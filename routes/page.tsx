import { getTranslations } from 'next-intl/server'
import { PLANS } from '../lib/plans'
import { PlanCard } from '../components/plan-card'

export default async function FitnessLandingPage() {
  const t = await getTranslations('fitness.landing')

  return (
    <main className="mx-auto max-w-6xl px-4 py-16">
      <section className="mb-16 text-center">
        <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
          {t('heroTitle')}
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          {t('heroSubtitle')}
        </p>
      </section>

      <section>
        <h2 className="sr-only">{t('ctaChoosePlan')}</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {PLANS.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>
      </section>
    </main>
  )
}
