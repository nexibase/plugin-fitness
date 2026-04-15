import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Button } from '@/components/ui/button'

export default async function FitnessThanksPage() {
  const t = await getTranslations('fitness.thanks')

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="mb-4 text-3xl font-bold">{t('title')}</h1>
      <p className="mb-8 text-muted-foreground">{t('body')}</p>
      <Button asChild variant="outline">
        <Link href="/fitness">{t('backToPlans')}</Link>
      </Button>
    </main>
  )
}
