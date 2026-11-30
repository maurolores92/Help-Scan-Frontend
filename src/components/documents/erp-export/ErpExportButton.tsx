import React from 'react'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import { DocumentItem } from 'src/store/apps/documents'
import { getErpSystemLabel } from 'src/types/apps/erpTypes'
import { ErpExportKindConfig } from 'src/views/apps/documents/erp-export/erpExportConfig'

interface ErpExportButtonProps {
  doc: DocumentItem
  config: ErpExportKindConfig
  erpLabel: string
  onExport: (doc: DocumentItem) => void
}

const SendBadgeIcon = ({ icon, color }: { icon: string; color: string }) => (
  <Box
    component='span'
    sx={{
      display: 'flex',
      borderRadius: '50%',
      bgcolor: 'background.paper',
      color,
      lineHeight: 0
    }}
  >
    <Icon icon={icon} fontSize={11} />
  </Box>
)

/**
 * Botón de precarga en el ERP. El ícono y el tooltip dependen del tipo de comprobante;
 * una vez precargado queda inactivo e informa en qué ERP se precargó.
 */
export const ErpExportButton = ({ doc, config, erpLabel, onExport }: ErpExportButtonProps) => {
  if (doc.erpExportedAt) {
    const exportedLabel = getErpSystemLabel(doc.erpExportedSystem || erpLabel)

    return (
      <Tooltip title={`El documento fue precargado en ${exportedLabel}`}>
        <span>
          <IconButton size='small' disabled aria-label={`Documento precargado en ${exportedLabel}`}>
            <Badge
              overlap='circular'
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={<SendBadgeIcon icon='tabler:circle-check-filled' color='success.main' />}
            >
              <Icon icon={config.icon} fontSize={19} />
            </Badge>
          </IconButton>
        </span>
      </Tooltip>
    )
  }

  const tooltip = `Enviar ${config.noun} a ${erpLabel}`

  return (
    <Tooltip title={tooltip}>
      <IconButton size='small' color='success' aria-label={tooltip} onClick={() => onExport(doc)}>
        <Badge
          overlap='circular'
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          badgeContent={<SendBadgeIcon icon='tabler:circle-arrow-up-right-filled' color='success.main' />}
        >
          <Icon icon={config.icon} fontSize={19} />
        </Badge>
      </IconButton>
    </Tooltip>
  )
}

export default ErpExportButton
