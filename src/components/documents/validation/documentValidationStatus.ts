import { DocumentUserRef } from 'src/store/apps/documents'

export type DocumentReviewOutcome = 'validated' | 'rejected'

/** Campos mínimos de un comprobante para saber si un usuario lo revisó (validó o rechazó). */
export interface ReviewableDocument {
  status: string
  validatedByUserId?: number | null
  validatedAt?: string | null
  validatedBy?: DocumentUserRef | null
  validationNotes?: string | null
}

/** Validación humana: el documento fue confirmado por un usuario y no está rechazado. */
export const isDocumentHumanValidated = (doc: ReviewableDocument): boolean =>
  doc.status === 'VALIDATED' || (Boolean(doc.validatedByUserId) && doc.status !== 'REJECTED')

/** Resultado de la revisión humana, o `null` si nadie lo revisó todavía. */
export const resolveDocumentReviewOutcome = (doc: ReviewableDocument): DocumentReviewOutcome | null => {
  if (doc.status === 'REJECTED') return 'rejected'
  if (isDocumentHumanValidated(doc)) return 'validated'

  return null
}

/** "Nombre Apellido" del usuario; si no tiene nombre cargado, usa @usuario o email. */
export const formatDocumentUserName = (user?: DocumentUserRef | null): string | null => {
  if (!user) return null

  const fullName = `${user.name || ''} ${user.lastName || ''}`.trim()
  if (fullName) return fullName
  if (user.username) return `@${user.username}`

  return user.email || null
}

/** Nombre de quien validó o rechazó el comprobante (null si no fue revisado). */
export const resolveDocumentReviewerName = (doc: ReviewableDocument): string | null =>
  resolveDocumentReviewOutcome(doc) ? formatDocumentUserName(doc.validatedBy) : null

const OUTCOME_VERB: Record<DocumentReviewOutcome, string> = {
  validated: 'Validado',
  rejected: 'Rechazado'
}

/** Texto del tooltip: "Validado por X el …" / "Rechazado por X el … · Motivo: …". */
export const buildReviewTooltip = (
  outcome: DocumentReviewOutcome,
  reviewerName: string | null,
  reviewedAt?: string | null,
  notes?: string | null
): string => {
  const who = `${OUTCOME_VERB[outcome]} por ${reviewerName || 'usuario'}`
  const when = reviewedAt ? ` el ${new Date(reviewedAt).toLocaleString('es-AR')}` : ''
  const reason = outcome === 'rejected' && notes ? ` · Motivo: ${notes}` : ''

  return `${who}${when}${reason}`
}
