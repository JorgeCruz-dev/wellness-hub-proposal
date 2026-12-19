import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Flame, Globe2, KeyRound, LayoutDashboard, Lock, ShieldCheck, SunMoon, TrendingUp } from 'lucide-react';
import { Card } from '@wellness/ui';
import { PublicLayout } from '../layout/PublicLayout';
import { useSession } from '../session/SessionContext';
import { sections } from '../sections';

const primaryLink =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** Static picture of the personal dashboard for the hero. Not interactive. */
function DashboardPreview() {
  const { t } = useTranslation();
  const rows = sections.slice(0, 4);
  const progress = [68, 45, 80, 30];
  return (
    <div aria-hidden className="rounded-2xl bg-white p-5 text-brand-ink shadow-2xl ring-1 ring-black/5 dark:bg-surface dark:text-ink">
      <div className="flex items-center justify-between">
        <p className="font-medium">{t('landing.preview.greeting')}</p>
        <span className="flex items-center gap-1 rounded-full bg-brand-turquoise/15 px-2.5 py-1 text-xs font-medium text-brand-navy dark:text-brand-turquoise">
          <Flame className="size-3.5" />
          {t('landing.preview.streak')}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-4 rounded-xl bg-brand-navy p-4 text-white">
        <svg viewBox="0 0 120 120" className="size-20 shrink-0">
          <circle cx="60" cy="60" r="50" fill="none" strokeWidth="12" stroke="white" strokeOpacity="0.15" />
          <circle cx="60" cy="60" r="50" fill="none" strokeWidth="12" strokeLinecap="round" stroke="var(--color-brand-turquoise)" strokeDasharray={`${0.72 * 314} 314`} transform="rotate(-90 60 60)" />
          <text x="60" y="70" textAnchor="middle" fill="white" fontSize="30" fontWeight="500">72</text>
        </svg>
        <div>
          <p className="text-sm font-medium">{t('landing.preview.score')}</p>
          <p className="text-xs text-white/70">{t('landing.preview.scoreHint')}</p>
        </div>
      </div>
      <ul className="mt-4 space-y-3">
        {rows.map((section, index) => {
          const Icon = section.icon;
          return (
            <li key={section.key} className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full" style={{ backgroundColor: `color-mix(in srgb, ${section.accent} 15%, transparent)` }}>
                <Icon className="size-4" style={{ color: section.accent }} />
              </span>
              <div className="flex-1">
                <p className="text-sm">{t('title', { ns: section.namespace })}</p>
                <div className="mt-1 h-1.5 rounded-full bg-black/10 dark:bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${progress[index]}%`, backgroundColor: section.accent }} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function LandingPage() {
  const { t } = useTranslation();
  const { auth } = useSession();
  const cta = auth ? '/' : '/login';
  const ctaLabel = auth ? t('landing.openApp') : t('landing.signIn');

  const steps = [
    { icon: KeyRound, key: 'signIn' },
    { icon: LayoutDashboard, key: 'plan' },
    { icon: TrendingUp, key: 'progress' },
  ] as const;
  const principles = [
    { icon: Lock, key: 'private' },
    { icon: ShieldCheck, key: 'reviewed' },
    { icon: Globe2, key: 'languages' },
    { icon: SunMoon, key: 'accessible' },
  ] as const;

  return (
    <PublicLayout
      action={
        <Link to={cta} className="rounded-full bg-white px-4 py-2 font-medium text-brand-navy hover:bg-white/90">
          {ctaLabel}
        </Link>
      }
    >
      {/* Hero */}
      <section className="bg-brand-navy text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-brand-turquoise">{t('landing.eyebrow')}</p>
            <h1 className="mt-4 text-4xl font-medium leading-tight sm:text-5xl">{t('landing.title')}</h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">{t('landing.subtitle')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={cta} className={`${primaryLink} bg-brand-turquoise text-brand-ink hover:bg-white`}>
                {ctaLabel}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href="#areas" className={`${primaryLink} border border-white/40 text-white hover:bg-white/10`}>
                {t('landing.explore')}
              </a>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-white/70">
              <KeyRound className="size-4" aria-hidden />
              {t('landing.ssoNote')}
            </p>
          </div>
          <div className="mx-auto w-full max-w-md lg:mr-0">
            <DashboardPreview />
          </div>
        </div>
      </section>

      {/* Areas */}
      <section id="areas" className="mx-auto max-w-7xl scroll-mt-6 px-6 py-16">
        <h2 className="text-3xl font-medium text-ink-strong">{t('landing.areasTitle')}</h2>
        <p className="mt-2 max-w-2xl text-ink-muted">{t('landing.areasText')}</p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {sections.map((section) => {
            const Icon = section.icon;
            const features = t(`landing.features.${section.key}`, { returnObjects: true }) as string[];
            return (
              <li key={section.key}>
                <Card className="h-full border-t-4" style={{ borderTopColor: section.accent }}>
                  <span className="grid size-11 place-items-center rounded-full" style={{ backgroundColor: `color-mix(in srgb, ${section.accent} 15%, transparent)` }}>
                    <Icon className="size-5" style={{ color: section.accent }} aria-hidden />
                  </span>
                  <h3 className="mt-4 font-medium text-ink-strong">{t('title', { ns: section.namespace })}</h3>
                  <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                    {features.map((feature) => (
                      <li key={feature} className="flex gap-2">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0" style={{ color: section.accent }} aria-hidden />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      {/* How it works */}
      <section className="border-y border-line bg-surface-subtle">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <h2 className="text-3xl font-medium text-ink-strong">{t('landing.howTitle')}</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map(({ icon: Icon, key }, index) => (
              <li key={key} className="relative rounded-card border border-line bg-surface p-6">
                <span className="absolute right-5 top-5 text-4xl font-medium text-ink-muted/20">{index + 1}</span>
                <Icon className="size-7 text-brand-blue dark:text-brand-turquoise" aria-hidden />
                <h3 className="mt-4 font-medium text-ink-strong">{t(`landing.steps.${key}.title`)}</h3>
                <p className="mt-2 text-sm text-ink-muted">{t(`landing.steps.${key}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Principles */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="text-3xl font-medium text-ink-strong">{t('landing.principlesTitle')}</h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map(({ icon: Icon, key }) => (
            <li key={key}>
              <Icon className="size-6 text-brand-blue dark:text-brand-turquoise" aria-hidden />
              <h3 className="mt-3 font-medium text-ink-strong">{t(`landing.principles.${key}.title`)}</h3>
              <p className="mt-1 text-sm text-ink-muted">{t(`landing.principles.${key}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Closing call to action */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand-navy p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-medium">{t('landing.closingTitle')}</h2>
            <p className="mt-2 text-white/80">{t('landing.closingText')}</p>
          </div>
          <Link to={cta} className={`${primaryLink} shrink-0 bg-brand-turquoise text-brand-ink hover:bg-white`}>
            {ctaLabel}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
