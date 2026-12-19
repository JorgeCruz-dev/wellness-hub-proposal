import { useTranslation } from 'react-i18next';
import { Badge } from '@wellness/ui';
import { formatNumber } from '../format';

const TONE: Record<string, 'success' | 'warning' | 'info' | 'neutral'> = {
  'Normal weight': 'success',
  Overweight: 'warning',
  Obese: 'warning',
  Underweight: 'info',
};

/** The BFF returns the category in English; the UI translates it. */
export const BMI_KEY: Record<string, string> = {
  Underweight: 'underweight',
  'Normal weight': 'normal',
  Overweight: 'overweight',
  Obese: 'obese',
};

export function BmiBadge({ bmi, category }: { bmi: number | null; category: string }) {
  const { t, i18n } = useTranslation('nutrition');
  if (bmi === null) return <Badge>{t('bmi.unknown')}</Badge>;
  return (
    <Badge tone={TONE[category] ?? 'neutral'}>
      {t('bmi.label')} {formatNumber(bmi, i18n.language, 1)} · {t(`bmi.${BMI_KEY[category] ?? 'unknown'}`)}
    </Badge>
  );
}
