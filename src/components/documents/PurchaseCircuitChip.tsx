import React from 'react'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { PurchaseCircuitRole, PurchaseCircuitSummary } from 'src/store/apps/documents'

interface PurchaseCircuitChipProps {
  circuit?: PurchaseCircuitSummary | null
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
  return 'Incompleto'
}

const buildTooltipLines = (circuit: PurchaseCircuitSummary): string => {
  const byRole = (role: PurchaseCircuitRole) =>
    (circuit.circuitDocs || []).filter(d => d.role === role)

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

  const lines = [
    formatLeg('orden_compra', circuit.hasOrder),
    formatLeg('remito', circuit.hasDelivery),
    formatLeg('factura', circuit.hasInvoice)
  ]
  if (circuit.status === 'INCOMPLETE') {
    lines.push('Clic para asociar comprobantes faltantes')
  }
  return lines.join('\n')
}

/** Chip compacto que muestra el estado del circuito 3-vías de compras (OC + Remito + Factura). */
export const PurchaseCircuitChip: React.FC<PurchaseCircuitChipProps> = ({ circuit, onClick }) => {
  if (!circuit || circuit.status === 'NOT_APPLICABLE') {
    return (
      <Typography variant='caption' sx={{ color: 'text.disabled' }}>
        —
      </Typography>
    )
  }

  const handleClick = onClick
    ? (e: React.MouseEvent) => {
        e.stopPropagation()
        onClick()
      }
    : undefined

  const tooltipText = buildTooltipLines(circuit)

  if (circuit.status === 'COMPLETE') {
    return (
      <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{tooltipText}</span>}>
        <Chip
          size='small'
          color='success'
          variant='outlined'
          icon={<Icon icon='tabler:circle-check' fontSize={13} />}
          label='Completo'
          onClick={handleClick}
          sx={{
            height: 22,
            fontSize: '0.67rem',
            fontWeight: 700,
            cursor: onClick ? 'pointer' : 'default',
            '& .MuiChip-label': { px: 0.65 },
            '& .MuiChip-icon': { ml: 0.45, mr: -0.25 }
          }}
        />
      </Tooltip>
    )
  }

  const isSingleMissing = circuit.missing.length === 1
  const label = resolveMissingLabel(circuit.missing)

  return (
    <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{tooltipText}</span>}>
      <Chip
        size='small'
        color={isSingleMissing ? 'warning' : 'default'}
        variant='outlined'
        icon={<Icon icon={isSingleMissing ? 'tabler:clock-exclamation' : 'tabler:alert-circle'} fontSize={13} />}
        label={label}
        onClick={handleClick}
        sx={{
          height: 22,
          fontSize: '0.65rem',
          fontWeight: isSingleMissing ? 700 : 600,
          borderStyle: isSingleMissing ? 'solid' : 'dashed',
          color: isSingleMissing ? undefined : 'text.secondary',
          cursor: onClick ? 'pointer' : 'default',
          '& .MuiChip-label': { px: 0.6 },
          '& .MuiChip-icon': { ml: 0.4, mr: -0.25 }
        }}
      />
    </Tooltip>
  )
}

export default PurchaseCircuitChip
