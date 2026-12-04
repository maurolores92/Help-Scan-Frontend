import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { DocumentItem } from 'src/store/apps/documents'
import StatusChip from 'src/components/common/StatusChip'
import {
  formatDocumentUserName,
  isDocumentHumanValidated
} from 'src/components/documents/validation/documentValidationStatus'

/** Alertas automáticas (duplicado, montos, CUIT) que siguen pendientes de revisión humana. */
const resolvePendingWarnings = (row: DocumentItem) => {
  if (isDocumentHumanValidated(row)) return []

  return Array.isArray(row.validationWarnings) ? row.validationWarnings : []
}

const SourceDetailLine = ({ icon, label, tooltip }: { icon: string; label: string; tooltip: string }) => (
  <Tooltip title={tooltip}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, maxWidth: 150 }}>
      <Icon icon={icon} fontSize={13} />
      <Typography variant='caption' color='text.secondary' noWrap sx={{ fontSize: '0.68rem', fontWeight: 500 }}>
        {label}
      </Typography>
    </Box>
  </Tooltip>
)

/**
 * Celda "Origen": canal de ingreso, quién lo cargó / impresora y alertas automáticas.
 * Las alertas se ocultan una vez que un usuario validó el comprobante.
 */
const DocumentSourceCell = ({ row }: { row: DocumentItem }) => {
  const warnings = resolvePendingWarnings(row)
  const hasDuplicate = warnings.some(w => w.code === 'DUPLICATE_FISCAL')
  const warningsTooltip = warnings.map(w => `• ${w.message}`).join('\n')
  const uploaderLabel = row.user ? formatDocumentUserName(row.user) || `Usuario #${row.user.id}` : ''

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25, py: 0, justifyContent: 'center' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, flexWrap: 'nowrap' }}>
        <StatusChip status={row.source} sx={{ height: 18, fontSize: '0.65rem' }} />
        {warnings.length > 0 && (
          <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{warningsTooltip}</span>}>
            <Chip
              size='small'
              color={hasDuplicate ? 'error' : 'warning'}
              label={hasDuplicate ? 'Duplicado' : `${warnings.length} alerta${warnings.length > 1 ? 's' : ''}`}
              icon={<Icon icon='tabler:alert-triangle' fontSize={12} />}
              sx={{ height: 18, fontSize: '0.6rem', fontWeight: 700 }}
            />
          </Tooltip>
        )}
      </Box>
      {uploaderLabel && (
        <SourceDetailLine
          icon='tabler:user'
          label={uploaderLabel}
          tooltip={`Originado por usuario: ${uploaderLabel}${row.user?.email ? ` (${row.user.email})` : ''}`}
        />
      )}
      {row.ftpDeviceName && (
        <SourceDetailLine
          icon='tabler:printer'
          label={row.ftpDeviceName}
          tooltip={`Impresora / Escáner: ${row.ftpDeviceName}`}
        />
      )}
    </Box>
  )
}

export default DocumentSourceCell
