import { CompactLinkedDocSummary, DocumentConciliationMembership } from 'src/store/apps/documents'

/** "Conciliación de Logística" → "Logística" (para que entre en la celda). */
export const shortConciliationName = (name: string): string => {
  const short = name.replace(/^conciliaci[oó]n\s+(de\s+)?/i, '').trim()

  return short || name
}

export const resolveMembershipLabel = (membership: DocumentConciliationMembership): string => {
  const name = shortConciliationName(membership.templateName)
  if (membership.status === 'COMPLETE') return name
  if (membership.missing.length === 1) return `${name}: Pend. ${membership.missing[0]}`

  return `${name}: Pend. ${membership.missing.length}`
}

const formatDocNumbers = (docs: Array<{ id: number; documentNumber: string | null }>) => {
  const nums = docs
    .slice(0, 3)
    .map(d => (d.documentNumber ? `N° ${d.documentNumber}` : `#${d.id}`))
    .join(', ')

  return docs.length > 3 ? `${nums} (+${docs.length - 3})` : nums
}

const describeMembership = (membership: DocumentConciliationMembership): string[] => {
  const status = membership.status === 'COMPLETE' ? 'Completa' : 'Incompleta'
  const lines = [`${membership.templateName} — ${status}`]
  for (const leg of membership.legs) {
    lines.push(
      leg.documents.length > 0 ? `✅ ${leg.label}: ${formatDocNumbers(leg.documents)}` : `❌ Pendiente ${leg.label}`
    )
  }

  return lines
}

const describeLinkedDoc = (item: CompactLinkedDocSummary): string => {
  const rel = item.relatedDocument
  const typeStr = (rel?.documentType || 'DOCUMENTO').replace(/_/g, ' ').toUpperCase()
  const letterStr = rel?.documentLetter ? ` (${rel.documentLetter})` : ''
  const numStr = rel?.documentNumber ? ` N° ${rel.documentNumber}` : ` ${rel?.originalName || `#${rel?.id}`}`

  return `• ${typeStr}${letterStr}${numStr}`
}

interface TooltipParams {
  memberships: DocumentConciliationMembership[]
  linkedSummary: CompactLinkedDocSummary[]
  linkedCount: number
  isInvoice: boolean
  purchaseOrderNumber?: string | null
}

/** Detalle completo de la celda: cada conciliación con sus requisitos y los demás comprobantes asociados. */
export const buildConciliationTooltip = ({
  memberships,
  linkedSummary,
  linkedCount,
  isInvoice,
  purchaseOrderNumber
}: TooltipParams): string => {
  if (memberships.length > 0) {
    const lines = memberships.flatMap((m, idx) => (idx > 0 ? ['', ...describeMembership(m)] : describeMembership(m)))
    const circuitIds = new Set(memberships.flatMap(m => m.legs.flatMap(leg => leg.documents.map(d => d.id))))
    const extraLinks = linkedSummary.filter(item => item.relatedDocument && !circuitIds.has(item.relatedDocument.id))
    if (extraLinks.length > 0) lines.push('', 'Otros asociados:', ...extraLinks.map(describeLinkedDoc))
    lines.push('', 'Clic para gestionar asociaciones')

    return lines.join('\n')
  }

  if (linkedCount > 0) {
    const lines =
      linkedSummary.length > 0
        ? linkedSummary.map(describeLinkedDoc)
        : [`${linkedCount} comprobante${linkedCount > 1 ? 's' : ''} asociado${linkedCount > 1 ? 's' : ''}`]

    return [...lines, 'Clic para ver o asociar'].join('\n')
  }

  if (isInvoice && purchaseOrderNumber) {
    return `OC detectada (${purchaseOrderNumber}) aún sin asociar.\nClic para asociar.`
  }

  return 'Sin comprobantes asociados.\nClic para asociar.'
}
