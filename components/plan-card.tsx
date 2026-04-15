import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'
import type { Plan } from '../lib/plans'

export async function PlanCard({ plan }: { plan: Plan }) {
  const t = await getTranslations('fitness.landing')

  return (
    <Card
      className={
        plan.popular
          ? 'relative border-primary border-2 shadow-lg'
          : 'relative'
      }
    >
      {plan.popular && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
          {t('mostPopular')}
        </Badge>
      )}
      <CardHeader>
        <CardTitle className="text-2xl">{plan.name}</CardTitle>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-4xl font-bold">${plan.priceUSD}</span>
          <span className="text-muted-foreground">
            / {t('perMonths', { months: plan.durationMonths })}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold text-muted-foreground">
            {t('featuresHeading')}
          </p>
          <ul className="space-y-2">
            {plan.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
        <Button asChild className="w-full">
          <Link href={`/fitness/apply?plan=${plan.id}`}>{t('applyNow')}</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
