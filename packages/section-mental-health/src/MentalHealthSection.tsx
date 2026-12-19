import { NavLink, Route, Routes } from 'react-router';
import { useTranslation } from 'react-i18next';
import { BookOpen, HeartHandshake, SmilePlus } from 'lucide-react';
import { PageHeader, cx } from '@wellness/ui';
import { CheckInPage } from './pages/CheckInPage';
import { GuidesPage } from './pages/GuidesPage';
import { SupportPage } from './pages/SupportPage';
import { paths } from './paths';

const tab = ({ isActive }: { isActive: boolean }) =>
  cx(
    'flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium transition-colors',
    isActive ? 'border-section-mental-health text-ink-strong' : 'border-transparent text-ink-muted hover:text-ink',
  );

/** Mental health: private mood check-ins, self-help guides and confidential support. Routes are relative to /mental-health. */
export default function MentalHealthSection() {
  const { t } = useTranslation('mental-health');
  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <nav aria-label={t('title')} className="mb-8 flex gap-6 overflow-x-auto border-b border-line">
        <NavLink to={paths.root} end className={tab}>
          <SmilePlus className="size-4" aria-hidden />
          {t('tabs.checkIn')}
        </NavLink>
        <NavLink to={paths.guides} className={tab}>
          <BookOpen className="size-4" aria-hidden />
          {t('tabs.guides')}
        </NavLink>
        <NavLink to={paths.support} className={tab}>
          <HeartHandshake className="size-4" aria-hidden />
          {t('tabs.support')}
        </NavLink>
      </nav>
      <Routes>
        <Route index element={<CheckInPage />} />
        <Route path="guides" element={<GuidesPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="*" element={<CheckInPage />} />
      </Routes>
    </>
  );
}
