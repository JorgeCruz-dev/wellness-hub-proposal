import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import type { ConsultationInput } from '@wellness/contracts';
import { Button, Card, ErrorState, LoadingState, snackbar } from '@wellness/ui';
import { useCreateConsultation, useMyNutrition, useUpdateConsultation } from '../api';
import { ConsultationFields } from '../components/ConsultationFields';
import { paths } from '../paths';

/** Adapted from capnutrition-ui OnboardingPage. Creates or edits the employee's consultation. */
export function ConsultationPage() {
  const { t } = useTranslation(['nutrition', 'common']);
  const navigate = useNavigate();
  const me = useMyNutrition();
  const create = useCreateConsultation();
  const update = useUpdateConsultation();
  const existing = me.data?.consultation ?? null;

  const { register, handleSubmit, reset, formState } = useForm<ConsultationInput>();
  useEffect(() => {
    if (existing) reset({ age: existing.age, weight: existing.weight, height: existing.height, reason: existing.reason });
  }, [existing, reset]);

  if (me.isPending) return <LoadingState label={t('common:state.loading')} />;

  const onSubmit = (input: ConsultationInput) => {
    if (existing) {
      update.mutate({ id: existing.id, input }, { onSuccess: () => navigate(paths.root) });
    } else {
      create.mutate(input, { onSuccess: () => navigate(paths.book) });
    }
  };
  const failed = create.isError || update.isError;

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-2xl font-medium text-ink-strong">{existing ? t('consultation.editTitle') : t('consultation.title')}</h2>
      <p className="mt-2 text-ink-muted">{t('consultation.text')}</p>
      <Card className="mt-6 p-8">
        <form onSubmit={handleSubmit(onSubmit, () => snackbar.show({ tone: 'warning', message: t('common:snackbar.invalid') }))} noValidate className="space-y-6">
          <ConsultationFields register={register} errors={formState.errors} idPrefix="consultation" />
          {failed && <ErrorState title={t('common:state.error')} retryLabel="" />}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6">
            <Link to={paths.root} className="px-3 text-sm text-ink-muted hover:text-ink">
              {t('form.cancel')}
            </Link>
            <Button type="submit" disabled={create.isPending || update.isPending}>
              {existing ? t('form.save') : t('consultation.continue')}
              {!existing && <ArrowRight className="size-4" aria-hidden />}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
