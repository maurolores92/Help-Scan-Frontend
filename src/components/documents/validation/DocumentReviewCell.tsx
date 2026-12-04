import { ReactNode } from 'react'
import ReviewOutcomeIndicator from './ReviewOutcomeIndicator'
import { formatDocumentUserName, resolveDocumentReviewOutcome, ReviewableDocument } from './documentValidationStatus'

interface DocumentReviewCellProps {
  doc: ReviewableDocument
  iconSize?: number

  /** Qué mostrar si el comprobante todavía no fue validado ni rechazado. */
  fallback?: ReactNode
}

/** Celda de la columna "Validado": resultado de la revisión + nombre de quien la hizo. */
const DocumentReviewCell = ({ doc, iconSize, fallback = null }: DocumentReviewCellProps) => {
  const outcome = resolveDocumentReviewOutcome(doc)
  if (!outcome) return <>{fallback}</>

  return (
    <ReviewOutcomeIndicator
      outcome={outcome}
      reviewerName={formatDocumentUserName(doc.validatedBy)}
      reviewedAt={doc.validatedAt}
      notes={doc.validationNotes}
      iconSize={iconSize}
    />
  )
}

export default DocumentReviewCell
