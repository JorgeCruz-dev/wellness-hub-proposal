import { NavLink, Route, Routes } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Stethoscope, UtensilsCrossed } from 'lucide-react';
import { PageHeader, cx, useCan } from '@wellness/ui';
import { MyPlanPage } from './pages/MyPlanPage';
import { ConsultationPage } from './pages/ConsultationPage';
import { BookAppointmentPage } from './pages/BookAppointmentPage';
import { NutritionistPage } from './pages/NutritionistPage';
import { paths } from './paths';

const tab = ({ isActive }: { isActive: boolean }) =>
  cx(
    'flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium transition-colors',
    isActive ? 'border-section-nutrition text-ink-strong' : 'border-transparent text-ink-muted hover:text-ink',
  );

/** Nutrition section, adapted from the capnutrition-ui proposal. Routes are relative to /nutrition. */
export default function NutritionSection() {
  const { t } = useTranslation('nutrition');
  const can = useCan();
  const isNutritionist = can('nutrition:manage');

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      {isNutritionist && (
        <nav aria-label={t('title')} className="mb-8 flex gap-6 border-b border-line">
          <NavLink to={paths.root} end className={tab}>
            <UtensilsCrossed className="size-4" aria-hidden />
            {t('tabs.myPlan')}
          </NavLink>
          <NavLink to={paths.nutritionist} className={tab}>
            <Stethoscope className="size-4" aria-hidden />
            {t('tabs.nutritionist')}
          </NavLink>
        </nav>
      )}
      <Routes>
        <Route index element={<MyPlanPage />} />
        <Route path="consultation" element={<ConsultationPage />} />
        <Route path="book" element={<BookAppointmentPage />} />
        {isNutritionist && <Route path="nutritionist" element={<NutritionistPage />} />}
        <Route path="*" element={<MyPlanPage />} />
      </Routes>
    </>
  );
}
