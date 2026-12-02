import React from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import { DocumentItem } from 'src/store/apps/documents'
import ErpExportButton from 'src/components/documents/erp-export/ErpExportButton'
import { getErpExportConfig } from './erp-export/erpExportConfig'

export interface DocumentActionHandlers {
  onPreview: (doc: DocumentItem) => void
  onViewLinks?: (doc: DocumentItem) => void
  onValidate: (doc: DocumentItem) => void
  onDelete: (doc: DocumentItem) => void
  onExportToErp: (doc: DocumentItem) => void
}

/** `enabled`: la empresa tiene ERP configurado y el usuario tiene permiso EXPORT_DOCUMENT_ERP. */
export interface DocumentErpExportOptions {
  enabled: boolean
  erpLabel: string
}

interface DocumentActionsCellProps {
  row: DocumentItem
  handlers: DocumentActionHandlers
  erpExport: DocumentErpExportOptions
}

/** Acciones por fila del listado de documentos: validar, ver PDF, enviar al ERP y eliminar. */
export const DocumentActionsCell = ({ row, handlers, erpExport }: DocumentActionsCellProps) => {
  const isPendingApproval = row.status === 'PENDING_APPROVAL'
  const erpConfig = erpExport.enabled ? getErpExportConfig(row) : null

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
      <Tooltip title={isPendingApproval ? 'Revisar y Validar Datos (Split-View)' : 'Editar / Validar Datos'}>
        <IconButton
          size='small'
          color={isPendingApproval ? 'warning' : 'default'}
          onClick={() => handlers.onValidate(row)}
        >
          <Icon icon={isPendingApproval ? 'tabler:clipboard-check' : 'tabler:edit'} fontSize={19} />
        </IconButton>
      </Tooltip>
      <Tooltip title='Ver PDF y Ficha OCR'>
        <IconButton size='small' color='primary' onClick={() => handlers.onPreview(row)}>
          <Icon icon='tabler:eye' fontSize={19} />
        </IconButton>
      </Tooltip>
      {handlers.onViewLinks && (
        <Tooltip title='Asociar / Ver comprobantes vinculados (OC / Facturas)'>
          <IconButton
            size='small'
            color={(row.linkedCount ?? 0) > 0 ? 'success' : 'secondary'}
            onClick={() => handlers.onViewLinks?.(row)}
          >
            <Icon icon='tabler:link' fontSize={19} />
          </IconButton>
        </Tooltip>
      )}
      {erpConfig && (
        <ErpExportButton doc={row} config={erpConfig} erpLabel={erpExport.erpLabel} onExport={handlers.onExportToErp} />
      )}
      <Tooltip title='Eliminar'>
        <IconButton size='small' color='error' onClick={() => handlers.onDelete(row)}>
          <Icon icon='tabler:trash' fontSize={19} />
        </IconButton>
      </Tooltip>
    </Box>
  )
}

export default DocumentActionsCell
