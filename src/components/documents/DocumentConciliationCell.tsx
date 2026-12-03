import React from 'react'
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import Icon from 'src/@core/components/icon'
import {
  CompactLinkedDocSummary,
  PurchaseCircuitRole,
  PurchaseCircuitSummary
} from 'src/store/apps/documents'

interface DocumentConciliationCellProps {
  documentType?: string | null
  purchaseOrderNumber?: string | null
  linkedSummary?: CompactLinkedDocSummary[]
  linkedCount?: number
  purchaseCircuit?: PurchaseCircuitSummary | null
  showCircuitStatus?: boolean
  onClick?: () => void
}

const ROLE_FULL_LABEL: Record<PurchaseCircuitRole, string> = {
  orden_compra: 'Orden de Compra',
  remito: 'Remito',
  factura: 'Factura'
}

const SINGLE_MISSING_LABEL: Record<PurchaseCircuitRole, string> = {
  orden_compra: 'Pend. OC',
  remito: 'Pend. Remito',
  factura: 'Pend. Factura'
}

const resolveMissingLabel = (missing: PurchaseCircuitRole[]): string => {
  if (missing.length === 1) return SINGLE_MISSING_LABEL[missing[0]]
  if (missing.length === 2) {
    const hasOc = missing.includes('orden_compra')
    const hasRem = missing.includes('remito')
    const hasFc = missing.includes('factura')
    if (hasOc && hasRem) return 'Pend. OC / Rem.'
    if (hasOc && hasFc) return 'Pend. OC / FC'
    if (hasRem && hasFc) return 'Pend. Rem. / FC'
  }
  return 'Incompleta'
}

const buildUnifiedTooltip = (params: {
  circuit?: PurchaseCircuitSummary | null
  showCircuitStatus: boolean
  linkedSummary: CompactLinkedDocSummary[]
  linkedCount: number
  isInvoice: boolean
  purchaseOrderNumber?: string | null
}): string => {
  const lines: string[] = []
  const { circuit, showCircuitStatus, linkedSummary, linkedCount, isInvoice, purchaseOrderNumber } = params

  if (showCircuitStatus && circuit && circuit.status !== 'NOT_APPLICABLE') {
    const byRole = (role: PurchaseCircuitRole) => (circuit.circuitDocs || []).filter(d => d.role === role)
    const formatLeg = (role: PurchaseCircuitRole, present: boolean) => {
      if (!present) return `❌ Pendiente ${ROLE_FULL_LABEL[role]}`
      const docs = byRole(role)
      const nums = docs
        .map(d => (d.documentNumber ? `N° ${d.documentNumber}` : `#${d.id}`))
        .slice(0, 3)
        .join(', ')
      const extra = docs.length > 3 ? ` (+${docs.length - 3})` : ''
      return `✅ ${ROLE_FULL_LABEL[role]}: ${nums || 'Asociado'}${extra}`
    }

    lines.push(formatLeg('orden_compra', circuit.hasOrder))
    lines.push(formatLeg('remito', circuit.hasDelivery))
    lines.push(formatLeg('factura', circuit.hasInvoice))

    const circuitIds = new Set((circuit.circuitDocs || []).map(d => d.id))
    const extraLinks = linkedSummary.filter(item => item.relatedDocument && !circuitIds.has(item.relatedDocument.id))
    if (extraLinks.length > 0) {
      lines.push('Otros asociados:')
      for (const item of extraLinks) {
        const rel = item.relatedDocument!
        const typeStr = (rel.documentType || 'DOC').replace(/_/g, ' ').toUpperCase()
        const numStr = rel.documentNumber ? ` N° ${rel.documentNumber}` : ` #${rel.id}`
        lines.push(`• ${typeStr}${numStr}`)
      }
    }

    if (isInvoice && !circuit.hasOrder && purchaseOrderNumber) {
      lines.push(`Referencia detectada en PDF: OC ${purchaseOrderNumber}`)
    }
    lines.push('Clic para gestionar asociaciones')
    return lines.join('\n')
  }

  if (linkedCount > 0) {
    if (linkedSummary.length > 0) {
      for (const item of linkedSummary) {
        const rel = item.relatedDocument
        const typeStr = (rel?.documentType || 'DOCUMENTO').replace(/_/g, ' ').toUpperCase()
        const letterStr = rel?.documentLetter ? ` (${rel.documentLetter})` : ''
        const numStr = rel?.documentNumber ? ` N° ${rel.documentNumber}` : ` ${rel?.originalName || `#${rel?.id}`}`
        lines.push(`• ${typeStr}${letterStr}${numStr}`)
      }
    } else {
      lines.push(`${linkedCount} comprobante${linkedCount > 1 ? 's' : ''} asociado${linkedCount > 1 ? 's' : ''}`)
    }
    lines.push('Clic para ver o asociar')
    return lines.join('\n')
  }

  if (isInvoice && purchaseOrderNumber) {
    return `OC detectada (${purchaseOrderNumber}) aún sin asociar.\nClic para asociar.`
  }

  return 'Sin comprobantes asociados.\nClic para asociar.'
}

type Tone = 'success' | 'warning' | 'info' | 'muted'

/**
 * Celda unificada de Conciliación y Asociaciones:
 * muestra en un solo badge suave el estado 3-vías (Completa / Pend. Factura / Pend. Remito / Pend. OC)
 * junto con un contador discreto de documentos vinculados. Todo el detalle vive en el tooltip.
 */
export const DocumentConciliationCell: React.FC<DocumentConciliationCellProps> = ({
  documentType,
  purchaseOrderNumber,
  linkedSummary = [],
  linkedCount = 0,
  purchaseCircuit,
  showCircuitStatus = true,
  onClick
}) => {
  const normalizedType = (documentType || '').toLowerCase().trim()
  const isInvoice = normalizedType.includes('factura') || normalizedType.includes('ticket')
  const count = linkedSummary.length || linkedCount
  const hasCircuit = Boolean(showCircuitStatus && purchaseCircuit && purchaseCircuit.status !== 'NOT_APPLICABLE')

  let tone: Tone = 'muted'
  let iconName = 'tabler:link-plus'
  let label = 'Sin asociar'

  if (hasCircuit && purchaseCircuit) {
    if (purchaseCircuit.status === 'COMPLETE') {
      tone = 'success'
      iconName = 'tabler:circle-check-filled'
      label = 'Completa'
    } else {
      const isSingleMissing = purchaseCircuit.missing.length === 1
      tone = isSingleMissing ? 'warning' : 'muted'
      iconName = isSingleMissing ? 'tabler:clock-exclamation' : 'tabler:git-branch'
      label = resolveMissingLabel(purchaseCircuit.missing)
    }
  } else if (count > 0) {
    tone = 'info'
    iconName = 'tabler:link'
    label = count === 1 ? '1 asociado' : `${count} asociados`
  } else if (isInvoice && purchaseOrderNumber) {
    tone = 'warning'
    iconName = 'tabler:link-off'
    label = 'OC sin vinc.'
  }

  const showCountPill = hasCircuit && count > 0
  const tooltipText = buildUnifiedTooltip({
    circuit: purchaseCircuit,
    showCircuitStatus,
    linkedSummary,
    linkedCount: count,
    isInvoice,
    purchaseOrderNumber
  })

  return (
    <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{tooltipText}</span>} arrow>
      <Box
        role='button'
        tabIndex={0}
        onClick={e => {
          if (onClick) {
            e.stopPropagation()
            onClick()
          }
        }}
        onKeyDown={e => {
          if ((e.key === 'Enter' || e.key === ' ') && onClick) {
            e.preventDefault()
            e.stopPropagation()
            onClick()
          }
        }}
        sx={theme => {
          const paletteMap = {
            success: {
              bg: alpha(theme.palette.success.main, 0.13),
              hoverBg: alpha(theme.palette.success.main, 0.22),
              fg: theme.palette.mode === 'dark' ? theme.palette.success.light : theme.palette.success.dark,
              pillBg: alpha(theme.palette.success.main, 0.22)
            },
            warning: {
              bg: alpha(theme.palette.warning.main, 0.13),
              hoverBg: alpha(theme.palette.warning.main, 0.22),
              fg: theme.palette.mode === 'dark' ? theme.palette.warning.light : theme.palette.warning.dark,
              pillBg: alpha(theme.palette.warning.main, 0.22)
            },
            info: {
              bg: alpha(theme.palette.info.main, 0.12),
              hoverBg: alpha(theme.palette.info.main, 0.2),
              fg: theme.palette.mode === 'dark' ? theme.palette.info.light : theme.palette.info.dark,
              pillBg: alpha(theme.palette.info.main, 0.2)
            },
            muted: {
              bg: theme.palette.action.hover,
              hoverBg: theme.palette.action.selected,
              fg: theme.palette.text.secondary,
              pillBg: alpha(theme.palette.text.primary, 0.1)
            }
          }[tone]

          return {
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.55,
            px: 1.1,
            py: 0.35,
            borderRadius: '999px',
            bgcolor: paletteMap.bg,
            color: paletteMap.fg,
            cursor: onClick ? 'pointer' : 'default',
            transition: 'background-color 0.15s ease, transform 0.1s ease',
            maxWidth: '100%',
            '&:hover': onClick ? { bgcolor: paletteMap.hoverBg } : undefined
          }
        }}
      >
        <Icon icon={iconName} fontSize={13} style={{ flexShrink: 0 }} />
        <Typography
          component='span'
          variant='caption'
          noWrap
          sx={{
            fontSize: '0.69rem',
            fontWeight: tone === 'muted' ? 600 : 700,
            lineHeight: 1.2,
            color: 'inherit'
          }}
        >
          {label}
        </Typography>
        {showCountPill && (
          <Box
            component='span'
            sx={theme => ({
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 16,
              height: 16,
              px: 0.45,
              borderRadius: '999px',
              fontSize: '0.62rem',
              fontWeight: 700,
              lineHeight: 1,
              bgcolor:
                tone === 'success'
                  ? alpha(theme.palette.success.main, 0.22)
                  : tone === 'warning'
                    ? alpha(theme.palette.warning.main, 0.22)
                    : alpha(theme.palette.text.primary, 0.12),
              color: 'inherit'
            })}
          >
            {count}
          </Box>
        )}
      </Box>
    </Tooltip>
  )
}

export default DocumentConciliationCell
