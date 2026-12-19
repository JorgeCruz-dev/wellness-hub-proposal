import { NavLink, Route, Routes, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Calculator, GraduationCap, Target } from 'lucide-react';
import { PageHeader, cx } from '@wellness/ui';
import { LessonsPage } from './pages/LessonsPage';
import { LessonPage } from './pages/LessonPage';
import { BudgetPage } from './pages/BudgetPage';
import { GoalsPage } from './pages/GoalsPage';
import { paths } from './paths';

const tab = ({ isActive }: { isActive: boolean }) =>
  cx(
    'flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium transition-colors',
    isActive ? 'border-section-finance text-ink-strong' : 'border-transparent text-ink-muted hover:text-ink',
  );

/** Financial education: lessons with quizzes, a monthly budget and savings goals. Routes are relative to /finance. */
export default function FinanceSection() {
  const { t } = useTranslation('finance');
  const { pathname } = useLocation();
  // A lesson page belongs to the Lessons tab.
  const inLesson = pathname.startsWith('/finance/lesson/');
  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <nav aria-label={t('title')} className="mb-8 flex gap-6 overflow-x-auto border-b border-line">
        <NavLink to={paths.root} end className={({ isActive }) => tab({ isActive: isActive || inLesson })}>
          <GraduationCap className="size-4" aria-hidden />
          {t('tabs.lessons')}
        </NavLink>
        <NavLink to={paths.budget} className={tab}>
          <Calculator className="size-4" aria-hidden />
          {t('tabs.budget')}
        </NavLink>
        <NavLink to={paths.goals} className={tab}>
          <Target className="size-4" aria-hidden />
          {t('tabs.goals')}
        </NavLink>
      </nav>
      <Routes>
        <Route index element={<LessonsPage />} />
        <Route path="lesson/:id" element={<LessonPage />} />
        <Route path="budget" element={<BudgetPage />} />
        <Route path="goals" element={<GoalsPage />} />
        <Route path="*" element={<LessonsPage />} />
      </Routes>
    </>
  );
}
