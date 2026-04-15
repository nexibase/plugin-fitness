export type PlanId = 'basic' | 'standard' | 'premium'

export type Plan = {
  id: PlanId
  name: string
  priceUSD: number
  durationMonths: number
  features: string[]
  popular?: boolean
}

export const PLANS: readonly Plan[] = [
  {
    id: 'basic',
    name: 'Basic',
    priceUSD: 49,
    durationMonths: 1,
    features: [
      'Full gym access',
      'Locker room',
      '1 orientation session',
    ],
  },
  {
    id: 'standard',
    name: 'Standard',
    priceUSD: 89,
    durationMonths: 3,
    features: [
      'Everything in Basic',
      'Group classes',
      '2 personal training sessions',
      'Priority booking',
    ],
    popular: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    priceUSD: 149,
    durationMonths: 6,
    features: [
      'Everything in Standard',
      'Unlimited personal training',
      'Sauna and spa access',
      'Nutrition consultation',
    ],
  },
] as const

export const PLAN_IDS = PLANS.map(p => p.id) as PlanId[]

export function getPlanById(id: string): Plan | undefined {
  return PLANS.find(p => p.id === (id as PlanId))
}
