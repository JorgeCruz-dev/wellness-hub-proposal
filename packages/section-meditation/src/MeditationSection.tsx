import { Route, Routes } from 'react-router';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@wellness/ui';
import { CatalogPage } from './pages/CatalogPage';
import { PlayerPage } from './pages/PlayerPage';

/** Meditation: session catalog with personal stats, and a guided player. Routes are relative to /meditation. */
export default function MeditationSection() {
  const { t } = useTranslation('meditation');
  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <Routes>
        <Route index element={<CatalogPage />} />
        <Route path="session/:id" element={<PlayerPage />} />
        <Route path="*" element={<CatalogPage />} />
      </Routes>
    </>
  );
}
