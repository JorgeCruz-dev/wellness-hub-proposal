import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { ConsultationInput } from '@wellness/contracts';
import { Input, Textarea } from '@wellness/ui';

/** Age, weight, height and goal: the BFF's NutritionConsultationRequest, shared by the employee and nutritionist forms. */
export function ConsultationFields({
  register,
  errors,
  idPrefix,
}: {
  register: UseFormRegister<ConsultationInput>;
  errors: FieldErrors<ConsultationInput>;
  idPrefix: string;
}) {
  const { t } = useTranslation('nutrition');
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-3">
        <Input
          id={`${idPrefix}-age`}
          label={t('form.age')}
          type="number"
          inputMode="numeric"
          placeholder="28"
          error={errors.age?.message}
          {...register('age', {
            valueAsNumber: true,
            required: t('form.required'),
            min: { value: 16, message: t('form.ageMin') },
            max: { value: 120, message: t('form.invalid') },
          })}
        />
        <Input
          id={`${idPrefix}-weight`}
          label={t('form.weight')}
          type="number"
          step="0.1"
          inputMode="decimal"
          placeholder="75.5"
          error={errors.weight?.message}
          {...register('weight', {
            valueAsNumber: true,
            required: t('form.required'),
            min: { value: 30, message: t('form.invalid') },
            max: { value: 350, message: t('form.invalid') },
          })}
        />
        <Input
          id={`${idPrefix}-height`}
          label={t('form.height')}
          type="number"
          inputMode="numeric"
          placeholder="175"
          error={errors.height?.message}
          {...register('height', {
            valueAsNumber: true,
            required: t('form.required'),
            min: { value: 100, message: t('form.invalid') },
            max: { value: 250, message: t('form.invalid') },
          })}
        />
      </div>
      <Textarea
        id={`${idPrefix}-reason`}
        label={t('form.reason')}
        placeholder={t('form.reasonPlaceholder')}
        error={errors.reason?.message}
        {...register('reason', {
          required: t('form.required'),
          minLength: { value: 10, message: t('form.reasonMin') },
        })}
      />
    </>
  );
}
