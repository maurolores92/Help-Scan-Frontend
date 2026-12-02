import React from 'react'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import { CompactLinkedDocSummary } from 'src/store/apps/documents'

interface DocumentLinkedChipsProps {
  documentType?: string | null
  purchaseOrderNumber?: string | null
  linkedSummary?: CompactLinkedDocSummary[]
  linkedCount?: number
  onClick?: () => void
}

/** Chip compacto que muestra solo la cantidad de documentos asociados; el detalle se ve en el tooltip. */
export const DocumentLinkedChips: React.FC<DocumentLinkedChipsProps> = ({
  documentType,
  purchaseOrderNumber,
  linkedSummary = [],
  linkedCount = 0,
  onClick
}) => {
  const normalizedSelf = (documentType || '').toLowerCase().trim()
  const isOrder = normalizedSelf.includes('orden_compra') || normalizedSelf === 'oc'
  const isInvoice = normalizedSelf.includes('factura') || normalizedSelf.includes('ticket')
  const count = linkedSummary.length || linkedCount

  const handleClick = onClick
    ? (e: React.MouseEvent) => {
        e.stopPropagation()
        onClick()
      }
    : undefined

  if (count > 0) {
    const tooltipLines =
      linkedSummary.length > 0
        ? linkedSummary.map(item => {
            const rel = item.relatedDocument
            const typeStr = (rel?.documentType || 'DOCUMENTO').replace(/_/g, ' ').toUpperCase()
            const letterStr = rel?.documentLetter ? ` (${rel.documentLetter})` : ''
            const numStr = rel?.documentNumber ? ` N° ${rel.documentNumber}` : ` ${rel?.originalName || `#${rel?.id}`}`
            const dateStr = rel?.documentDate ? ` · ${rel.documentDate}` : ''
            return `• ${typeStr}${letterStr}${numStr}${dateStr}`
          })
        : [`${count} comprobante${count > 1 ? 's' : ''} asociado${count > 1 ? 's' : ''}`]

    const hasOrderLink = linkedSummary.some(item => item.linkType === 'ORDER_FULFILLMENT')

    return (
      <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{tooltipLines.join('\n')}</span>}>
        <Chip
          size='small'
          color={hasOrderLink ? 'success' : 'info'}
          variant='outlined'
          icon={<Icon icon='tabler:link' fontSize={13} />}
          label={String(count)}
          onClick={handleClick}
          sx={{
            height: 22,
            minWidth: 46,
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: onClick ? 'pointer' : 'default',
            '& .MuiChip-label': { px: 0.7 },
            '& .MuiChip-icon': { ml: 0.5, mr: -0.25 }
          }}
        />
      </Tooltip>
    )
  }

  if (isInvoice && purchaseOrderNumber) {
    return (
      <Tooltip title={`OC detectada (${purchaseOrderNumber}) aún sin asociar. Clic para asociar.`}>
        <Chip
          size='small'
          color='warning'
          variant='outlined'
          icon={<Icon icon='tabler:link-off' fontSize={13} />}
          label='0'
          onClick={handleClick}
          sx={{
            height: 22,
            minWidth: 46,
            fontSize: '0.72rem',
            fontWeight: 700,
            borderStyle: 'dashed',
            cursor: onClick ? 'pointer' : 'default',
            '& .MuiChip-label': { px: 0.7 },
            '& .MuiChip-icon': { ml: 0.5, mr: -0.25 }
          }}
        />
      </Tooltip>
    )
  }

  const emptyTooltip = isOrder
    ? 'Orden de Compra sin facturas asociadas. Clic para asociar.'
    : 'Sin comprobantes asociados. Clic para asociar.'

  return (
    <Tooltip title={emptyTooltip}>
      <Chip
        size='small'
        variant='outlined'
        icon={<Icon icon='tabler:link-plus' fontSize={13} />}
        label='0'
        onClick={handleClick}
        sx={{
          height: 22,
          minWidth: 46,
          fontSize: '0.72rem',
          fontWeight: 600,
          color: 'text.secondary',
          borderColor: 'divider',
          cursor: onClick ? 'pointer' : 'default',
          '& .MuiChip-label': { px: 0.7 },
          '& .MuiChip-icon': { ml: 0.5, mr: -0.25 }
        }}
      />
    </Tooltip>
  )
}

export default DocumentLinkedChips
