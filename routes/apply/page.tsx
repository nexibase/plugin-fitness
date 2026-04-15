import { getTranslations } from 'next-intl/server'
import { getPlanById, type PlanId } from '../../lib/plans'
import { ApplyForm } from '../../components/apply-form'

function resolveInitialPlan(raw: string | string[] | undefined): PlanId {
  const candidate = Array.isArray(raw) ? raw[0] : raw
  return (getPlanById(candidate ?? '')?.id as PlanId | undefined) ?? 'standard'
}

export default async function FitnessApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>
}) {
  const t = await getTranslations('fitness.form')
  const params = await searchParams
  const initialPlan = resolveInitialPlan(params.plan)

  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <h1 className="mb-8 text-3xl font-bold">{t('title')}</h1>
      <ApplyForm initialPlan={initialPlan} />
    </main>
  )
}
