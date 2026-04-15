'use client'

import { useState, useTransition, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PLANS, type PlanId } from '../lib/plans'

type FieldErrors = Partial<Record<'name' | 'phone' | 'email' | 'planId', string>>

export function ApplyForm({ initialPlan }: { initialPlan: PlanId }) {
  const t = useTranslations('fitness.form')
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [planId, setPlanId] = useState<PlanId>(initialPlan)

  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)

    const localErrors: FieldErrors = {}
    if (!name.trim())  localErrors.name  = t('errors.nameRequired')
    if (!phone.trim()) localErrors.phone = t('errors.phoneRequired')
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors)
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/fitness/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email: email || undefined, planId }),
      })

      if (res.status === 201) {
        startTransition(() => router.push('/fitness/thanks'))
        return
      }

      if (res.status === 400) {
        const data = (await res.json().catch(() => ({}))) as { errors?: FieldErrors }
        setErrors(data.errors ?? {})
        return
      }

      setFormError(t('genericError'))
    } catch {
      setFormError(t('genericError'))
    } finally {
      setSubmitting(false)
    }
  }

  const busy = submitting || isPending

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="fitness-name">{t('name')}</Label>
        <Input
          id="fitness-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={!!errors.name}
          disabled={busy}
        />
        {errors.name && <p className="mt-1 text-sm text-destructive">{errors.name}</p>}
      </div>

      <div>
        <Label htmlFor="fitness-phone">{t('phone')}</Label>
        <Input
          id="fitness-phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-invalid={!!errors.phone}
          disabled={busy}
        />
        {errors.phone && <p className="mt-1 text-sm text-destructive">{errors.phone}</p>}
      </div>

      <div>
        <Label htmlFor="fitness-email">{t('email')}</Label>
        <Input
          id="fitness-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!errors.email}
          disabled={busy}
        />
        {errors.email && <p className="mt-1 text-sm text-destructive">{errors.email}</p>}
      </div>

      <div>
        <Label htmlFor="fitness-plan">{t('plan')}</Label>
        <Select value={planId} onValueChange={(v) => setPlanId(v as PlanId)} disabled={busy}>
          <SelectTrigger id="fitness-plan">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PLANS.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name} — ${p.priceUSD} / {p.durationMonths}mo
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.planId && <p className="mt-1 text-sm text-destructive">{errors.planId}</p>}
      </div>

      {formError && <p className="text-sm text-destructive">{formError}</p>}

      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? t('submitting') : t('submit')}
      </Button>
    </form>
  )
}
