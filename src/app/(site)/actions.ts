'use server'

import { processLead, type LeadResult } from '../../lib/leads/submit'

/** Отправка заявки из формы (с JS, без перезагрузки). Типы результата: см. lib/leads/submit. */
export async function submitLead(formData: FormData): Promise<LeadResult> {
  return processLead(formData)
}
