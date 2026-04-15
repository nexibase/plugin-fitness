import { z } from 'zod'
import { PLAN_IDS } from './plans'

export const APPLICATION_STATUSES = ['pending', 'contacted', 'converted', 'rejected'] as const
export type ApplicationStatus = typeof APPLICATION_STATUSES[number]

export const applicationCreateSchema = z.object({
  name:   z.string().trim().min(1, 'Name is required').max(100),
  phone:  z.string().trim().min(1, 'Phone is required').max(30),
  email:  z.string().trim().email('Invalid email').max(255).optional().or(z.literal('').transform(() => undefined)),
  planId: z.enum(PLAN_IDS as [string, ...string[]]),
})

export type ApplicationCreateInput = z.infer<typeof applicationCreateSchema>

export const applicationUpdateSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  note:   z.string().max(5000).nullable().optional(),
}).refine(
  (data) => data.status !== undefined || data.note !== undefined,
  { message: 'No fields to update' }
)

export type ApplicationUpdateInput = z.infer<typeof applicationUpdateSchema>
