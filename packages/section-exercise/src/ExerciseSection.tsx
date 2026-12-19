import { NavLink, Route, Routes } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ClipboardList, LayoutDashboard, ListChecks } from 'lucide-react';
import { PageHeader, cx } from '@wellness/ui';
import { OverviewPage } from './pages/OverviewPage';
import { PlansPage } from './pages/PlansPage';
import { LogPage } from './pages/LogPage';
import { paths } from './paths';

const tab = ({ isActive }: { isActive: boolean }) =>
  cx(
    'flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium transition-colors',
    isActive ? 'border-section-exercise text-ink-strong' : 'border-transparent text-ink-muted hover:text-ink',
  );

/** Physical exercise: personal overview, plan catalog and workout log. Routes are relative to /exercise. */
export default function ExerciseSection() {
  const { t } = useTranslation('exercise');
  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <nav aria-label={t('title')} className="mb-8 flex gap-6 overflow-x-auto border-b border-line">
        <NavLink to={paths.root} end className={tab}>
          <LayoutDashboard className="size-4" aria-hidden />
          {t('tabs.overview')}
        </NavLink>
        <NavLink to={paths.plans} className={tab}>
          <ListChecks className="size-4" aria-hidden />
          {t('tabs.plans')}
        </NavLink>
        <NavLink to={paths.log} className={tab}>
          <ClipboardList className="size-4" aria-hidden />
          {t('tabs.log')}
        </NavLink>
      </nav>
      <Routes>
        <Route index element={<OverviewPage />} />
        <Route path="plans" element={<PlansPage />} />
        <Route path="log" element={<LogPage />} />
        <Route path="*" element={<OverviewPage />} />
      </Routes>
    </>
  );
}
