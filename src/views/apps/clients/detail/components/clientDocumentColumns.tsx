import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'
import Icon from 'src/@core/components/icon'
import StatusChip from 'src/components/common/StatusChip'
import ValidatorNameCaption from 'src/components/documents/validation/ValidatorNameCaption'
import { resolveDocumentReviewerName } from 'src/components/documents/validation/documentValidationStatus'
import DocumentConciliationCell from 'src/components/documents/DocumentConciliationCell'
import { DocumentItem } from 'src/store/apps/documents'
import { ClientDocumentItem, ClientDocumentRole } from 'src/types/apps/clientTypes'

const ROLE_CONFIG: Record<ClientDocumentRole, { label: string; color: 'success' | 'info' | 'warning' | 'default' }> = {
  issuer: { label: 'Emitido por cliente', color: 'success' },
  recipient: { label: 'Cliente destinatario', color: 'info' },
  both: { label: 'Emisor y destinatario', color: 'warning' },
  linked: { label: 'Vinculado', color: 'default' }
}

export interface ClientDocumentColumnHandlers {
  onPreviewPdf: (doc: ClientDocumentItem | DocumentItem) => void
  onViewLinks?: (doc: ClientDocumentItem | DocumentItem) => void
  onOpenValidation: (doc: ClientDocumentItem | DocumentItem) => void
}

/** Columnas del listado de comprobantes de la ficha de cliente/proveedor. */
export const buildClientDocumentColumns = ({
  onPreviewPdf,
  onViewLinks,
  onOpenValidation
}: ClientDocumentColumnHandlers): GridColDef[] =>
[
  {
    field: 'documentType',
    headerName: 'Comprobante',
    flex: 0.22,
    minWidth: 185,
    renderCell: ({ row }: { row: ClientDocumentItem }) => (
      <Box sx={{ overflow: 'hidden' }}>
        <Typography variant='body2' noWrap sx={{ fontWeight: 600 }}>
          {(row.normalizedDocumentType || row.documentType || 'DOCUMENTO').replace(/_/g, ' ').toUpperCase()}
          {row.documentLetter ? ` (${row.documentLetter})` : ''}
        </Typography>
        <Typography variant='caption' noWrap color='text.secondary' sx={{ display: 'block' }}>
          {row.documentNumber ? `N° ${row.documentNumber}` : row.originalName}
        </Typography>
      </Box>
    )
  },
  {
    field: 'clientRole',
    headerName: 'Rol en el Documento',
    flex: 0.16,
    minWidth: 155,
    renderCell: ({ row }: { row: ClientDocumentItem }) => {
      const cfg = ROLE_CONFIG[row.clientRole] || ROLE_CONFIG.linked

      return <Chip size='small' color={cfg.color} variant='outlined' label={cfg.label} sx={{ fontWeight: 600 }} />
    }
  },
  {
    field: 'counterparty',
    headerName: 'Emisor ↔ Destinatario',
    flex: 0.24,
    minWidth: 210,
    renderCell: ({ row }: { row: ClientDocumentItem }) => (
      <Box sx={{ overflow: 'hidden' }}>
        <Typography variant='body2' noWrap>
          De: {row.issuerName || '—'}
        </Typography>
        <Typography variant='caption' noWrap color='text.secondary' sx={{ display: 'block' }}>
          Para: {row.recipientName || '—'}
        </Typography>
      </Box>
    )
  },
  {
    field: 'documentDate',
    headerName: 'Fecha',
    width: 110,
    renderCell: ({ row }: { row: ClientDocumentItem }) => (
      <Typography variant='body2'>{row.documentDate || row.createdAt.slice(0, 10)}</Typography>
    )
  },
  {
    field: 'totalAmount',
    headerName: 'Importe',
    width: 150,
    renderCell: ({ row }: { row: ClientDocumentItem }) => {
      if (row.totalAmount === null || row.totalAmount === undefined) {
        return (
          <Typography variant='body2' color='text.disabled'>
            —
          </Typography>
        )
      }
      const curr = row.currency || '$'

      return (
        <Typography variant='body2' sx={{ fontWeight: 700 }}>
          {curr} {Number(row.totalAmount).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
        </Typography>
      )
    }
  },
  {
    field: 'status',
    headerName: 'Validación',
    width: 130,
    renderCell: ({ row }: { row: ClientDocumentItem }) => (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.25, minWidth: 0, maxWidth: '100%' }}>
        <StatusChip status={row.status} />
        <ValidatorNameCaption name={resolveDocumentReviewerName(row)} />
      </Box>
    )
  },
  {
    field: 'conciliations',
    headerName: 'Conciliación',
    width: 180,
    minWidth: 150,
    align: 'center' as const,
    headerAlign: 'center' as const,
    sortable: false,
    renderCell: ({ row }: { row: ClientDocumentItem }) => (
      <DocumentConciliationCell
        documentType={row.normalizedDocumentType || row.documentType}
        purchaseOrderNumber={row.purchaseOrderNumber}
        linkedSummary={row.linkedSummary}
        linkedCount={row.linkedCount}
        conciliations={row.conciliations}
        showCircuitStatus
        onClick={() => (onViewLinks ? onViewLinks(row) : onPreviewPdf(row))}
      />
    )
  },
  {
    field: 'actions',
    headerName: 'Acciones',
    width: 135,
    sortable: false,
    renderCell: ({ row }: { row: ClientDocumentItem }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
        <Tooltip title='Ver PDF'>
          <IconButton size='small' color='secondary' onClick={() => onPreviewPdf(row)}>
            <Icon icon='tabler:file-type-pdf' fontSize={19} />
          </IconButton>
        </Tooltip>
        {onViewLinks && (
          <Tooltip title='Asociar / Ver comprobantes vinculados'>
            <IconButton
              size='small'
              color={(row.linkedCount ?? 0) > 0 ? 'success' : 'default'}
              onClick={() => onViewLinks(row)}
            >
              <Icon icon='tabler:link' fontSize={19} />
            </IconButton>
          </Tooltip>
        )}
        <Tooltip title='Abrir formulario y validar'>
          <IconButton size='small' color='primary' onClick={() => onOpenValidation(row)}>
            <Icon icon='tabler:forms' fontSize={19} />
          </IconButton>
        </Tooltip>
      </Box>
    )
  }
]
