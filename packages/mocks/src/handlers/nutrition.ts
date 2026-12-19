import { http, HttpResponse } from 'msw';
import {
  AppointmentInput,
  ConsultationInput,
  bmiCategory,
  calculateBmi,
  type Appointment,
  type Consultation,
  type LocalizedText,
  type MealType,
} from '@wellness/contracts';
import seed from '../seed/nutrition.json';
import { collection, newId, now } from '../store';
import { forbidUnless, latency, localeOf, problem, roleOf, t } from '../http';

/* Stored without bmi: the mock derives it on every read, exactly like the BFF's response DTO. */
type StoredConsultation = Omit<Consultation, 'bmi' | 'bmiCategory'> & { ownerRole?: 'user' | 'admin' };
type StoredMealPlan = {
  id: 'default';
  targets: { calories: number; proteinG: number; carbsG: number; fatsG: number };
  meals: { id: string; type: MealType; time: string; kcal: number; food: LocalizedText }[];
};

const consultations = collection<{ id: string } & { data: StoredConsultation }>('nutrition:consultations', () =>
  seed.consultations.map((c) => ({ id: String(c.id), data: c })),
);
const appointments = collection<Appointment>('nutrition:appointments', () => seed.appointments);
const mealPlans = collection<StoredMealPlan>('nutrition:meal-plans', () => [
  { id: 'default', ...(seed.mealPlan as Omit<StoredMealPlan, 'id'>) },
]);

/** Demo employee who books through the app. */
const DEMO_EMPLOYEE = { name: 'Ana Torres', email: 'ana.torres@example.com' };

const toResponse = ({ ownerRole: _owner, ...c }: StoredConsultation): Consultation => {
  const bmi = calculateBmi(c.weight, c.height);
  return { ...c, bmi, bmiCategory: bmiCategory(bmi) };
};

const allConsultations = () => consultations.all().map((row) => toResponse(row.data));

/** BFF GlobalExceptionHandler shape for @Valid failures. */
const validationFailed = (issues: { path: PropertyKey[]; message: string }[]) =>
  HttpResponse.json(
    {
      status: 400,
      message: 'Validation failed',
      errors: Object.fromEntries(issues.map((issue) => [String(issue.path[0] ?? 'body'), issue.message])),
    },
    { status: 400 },
  );

const notFound = (id: string) => problem(404, 'Not Found', `Consultation not found with id: ${id}`);

const myConsultation = () =>
  consultations
    .all()
    .map((row) => row.data)
    .filter((c) => c.ownerRole === 'user')
    .at(-1);

const range = (url: URL, min: string, max: string) => ({
  min: Number(url.searchParams.get(min)),
  max: Number(url.searchParams.get(max)),
});

export const nutritionHandlers = [
  /* ---------- Exact copy of capnutrition-bff: /api/consultations ---------- */

  http.get('/api/consultations', async () => {
    await latency();
    return HttpResponse.json(allConsultations());
  }),

  http.get('/api/consultations/search/age', async ({ request }) => {
    await latency();
    const { min, max } = range(new URL(request.url), 'minAge', 'maxAge');
    return HttpResponse.json(allConsultations().filter((c) => c.age >= min && c.age <= max));
  }),

  http.get('/api/consultations/search/weight', async ({ request }) => {
    await latency();
    const { min, max } = range(new URL(request.url), 'minWeight', 'maxWeight');
    return HttpResponse.json(allConsultations().filter((c) => c.weight >= min && c.weight <= max));
  }),

  http.get('/api/consultations/search/bmi', async ({ request }) => {
    await latency();
    const { min, max } = range(new URL(request.url), 'minBmi', 'maxBmi');
    return HttpResponse.json(allConsultations().filter((c) => c.bmi !== null && c.bmi >= min && c.bmi <= max));
  }),

  http.get('/api/consultations/search/reason', async ({ request }) => {
    await latency();
    const keyword = (new URL(request.url).searchParams.get('keyword') ?? '').toLowerCase();
    return HttpResponse.json(allConsultations().filter((c) => c.reason.toLowerCase().includes(keyword)));
  }),

  http.get('/api/consultations/:id', async ({ params }) => {
    await latency();
    const row = consultations.find(String(params.id));
    return row ? HttpResponse.json(toResponse(row.data)) : notFound(String(params.id));
  }),

  http.post('/api/consultations', async ({ request }) => {
    await latency();
    const parsed = ConsultationInput.safeParse(await request.json());
    if (!parsed.success) return validationFailed(parsed.error.issues);
    const id = Math.max(0, ...consultations.all().map((row) => row.data.id)) + 1;
    // The BFF has no owner yet; the mock remembers it so "my consultation" works in the demo.
    const data: StoredConsultation = { ...parsed.data, id, createdAt: now(), updatedAt: null, ownerRole: roleOf(request) };
    consultations.insert({ id: String(id), data });
    return HttpResponse.json(toResponse(data), { status: 201 });
  }),

  http.put('/api/consultations/:id', async ({ request, params }) => {
    await latency();
    const row = consultations.find(String(params.id));
    if (!row) return notFound(String(params.id));
    const parsed = ConsultationInput.safeParse(await request.json());
    if (!parsed.success) return validationFailed(parsed.error.issues);
    const data: StoredConsultation = { ...row.data, ...parsed.data, updatedAt: now() };
    consultations.replace(row.id, { id: row.id, data });
    return HttpResponse.json(toResponse(data));
  }),

  http.delete('/api/consultations/:id', async ({ params }) => {
    await latency();
    const id = String(params.id);
    if (!consultations.remove(id)) return notFound(id);
    for (const appointment of appointments.all().filter((a) => String(a.consultationId) === id)) {
      appointments.remove(appointment.id);
    }
    return new HttpResponse(null, { status: 204 });
  }),

  /* ---------- New for the platform (backend backlog) ---------- */

  http.get('/api/nutrition/me', async () => {
    await latency();
    const mine = myConsultation();
    const appointment = mine ? appointments.all().find((a) => a.consultationId === mine.id) ?? null : null;
    return HttpResponse.json({ consultation: mine ? toResponse(mine) : null, appointment });
  }),

  http.get('/api/nutrition/meal-plan', async ({ request }) => {
    await latency();
    const locale = localeOf(request);
    const plan = mealPlans.find('default')!;
    return HttpResponse.json({
      targets: plan.targets,
      meals: plan.meals.map((meal) => ({ ...meal, food: t(meal.food, locale) })),
    });
  }),

  http.post('/api/nutrition/appointments', async ({ request }) => {
    await latency();
    const parsed = AppointmentInput.safeParse(await request.json());
    if (!parsed.success) return validationFailed(parsed.error.issues);
    const mine = myConsultation();
    if (!mine) return problem(409, 'Conflict', 'Start a consultation before booking an appointment');
    for (const existing of appointments.all().filter((a) => a.consultationId === mine.id)) appointments.remove(existing.id);
    const appointment: Appointment = {
      ...parsed.data,
      id: newId(),
      consultationId: mine.id,
      employeeName: DEMO_EMPLOYEE.name,
      email: DEMO_EMPLOYEE.email,
      createdAt: now(),
    };
    appointments.insert(appointment);
    return HttpResponse.json(appointment, { status: 201 });
  }),

  http.delete('/api/nutrition/appointments/:id', async ({ params }) => {
    await latency();
    return appointments.remove(String(params.id)) ? new HttpResponse(null, { status: 204 }) : problem(404, 'Not Found');
  }),

  // Nutritionist view (admin): upcoming appointments with their consultation, soonest first.
  http.get('/api/nutrition/appointments', async ({ request }) => {
    await latency();
    const denied = forbidUnless(request, 'nutrition:manage');
    if (denied) return denied;
    const byId = new Map(allConsultations().map((c) => [c.id, c]));
    const rows = appointments
      .all()
      .filter((a) => byId.has(a.consultationId))
      .map((a) => ({ ...a, consultation: byId.get(a.consultationId)! }))
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
    return HttpResponse.json(rows);
  }),
];
