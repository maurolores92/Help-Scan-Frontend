import React from 'react'
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { CompactLinkedDocSummary, DocumentConciliationMembership } from 'src/store/apps/documents'
import ConciliationPill, { ConciliationPillTone } from './conciliation-cell/ConciliationPill'
import { buildConciliationTooltip, resolveMembershipLabel } from './conciliation-cell/conciliationCellTooltip'

const MAX_VISIBLE_PILLS = 2

interface DocumentConciliationCellProps {
  documentType?: string | null
  purchaseOrderNumber?: string | null
  linkedSummary?: CompactLinkedDocSummary[]
  linkedCount?: number
  conciliations?: DocumentConciliationMembership[]
  showCircuitStatus?: boolean
  onClick?: () => void
}

interface PillSpec {
  key: string
  tone: ConciliationPillTone
  icon: string
  label: string
}

const membershipPill = (membership: DocumentConciliationMembership): PillSpec => {
  const isComplete = membership.status === 'COMPLETE'
  const isSingleMissing = membership.missing.length === 1

  return {
    key: `${membership.templateId}-${membership.circuitKey}`,
    tone: isComplete ? 'success' : isSingleMissing ? 'warning' : 'muted',
    icon: isComplete ? 'tabler:circle-check-filled' : isSingleMissing ? 'tabler:clock-exclamation' : 'tabler:git-branch',
    label: resolveMembershipLabel(membership)
  }
}

const fallbackPill = (count: number, isInvoice: boolean, purchaseOrderNumber?: string | null): PillSpec => {
  if (count > 0) {
    return { key: 'linked', tone: 'info', icon: 'tabler:link', label: count === 1 ? '1 asociado' : `${count} asociados` }
  }
  if (isInvoice && purchaseOrderNumber) {
    return { key: 'oc', tone: 'warning', icon: 'tabler:link-off', label: 'OC sin vinc.' }
  }

  return { key: 'none', tone: 'muted', icon: 'tabler:link-plus', label: 'Sin asociar' }
}

/**
 * Celda de Conciliación y Asociaciones: un badge por cada conciliación en la que participa
 * el documento (completas primero), o el estado de asociación si no participa en ninguna.
 * Todo el detalle (requisitos cumplidos y pendientes) vive en el tooltip.
 */
export const DocumentConciliationCell: React.FC<DocumentConciliationCellProps> = ({
  documentType,
  purchaseOrderNumber,
  linkedSummary = [],
  linkedCount = 0,
  conciliations = [],
  showCircuitStatus = true,
  onClick
}) => {
  const normalizedType = (documentType || '').toLowerCase().trim()
  const isInvoice = normalizedType.includes('factura') || normalizedType.includes('ticket')
  const count = linkedSummary.length || linkedCount
  const memberships = showCircuitStatus ? conciliations : []

  const pills =
    memberships.length > 0
      ? memberships.slice(0, MAX_VISIBLE_PILLS).map(membershipPill)
      : [fallbackPill(count, isInvoice, purchaseOrderNumber)]
  const hiddenCount = memberships.length - MAX_VISIBLE_PILLS

  const tooltipText = buildConciliationTooltip({
    memberships,
    linkedSummary,
    linkedCount: count,
    isInvoice,
    purchaseOrderNumber
  })

  const handleActivate = (e: React.SyntheticEvent) => {
    if (!onClick) return
    e.preventDefault()
    e.stopPropagation()
    onClick()
  }

  return (
    <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{tooltipText}</span>} arrow>
      <Box
        role='button'
        tabIndex={0}
        onClick={handleActivate}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') handleActivate(e)
        }}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 0.4,
          maxWidth: '100%',
          cursor: onClick ? 'pointer' : 'default'
        }}
      >
        {pills.map((pill, idx) => (
          <ConciliationPill
            key={pill.key}
            tone={pill.tone}
            icon={pill.icon}
            label={pill.label}
            count={idx === 0 && memberships.length > 0 ? count : undefined}
            clickable={Boolean(onClick)}
          />
        ))}
        {hiddenCount > 0 && (
          <Typography variant='caption' color='text.secondary' sx={{ fontSize: '0.62rem', lineHeight: 1 }}>
            +{hiddenCount} más
          </Typography>
        )}
      </Box>
    </Tooltip>
  )
}

export default DocumentConciliationCell
