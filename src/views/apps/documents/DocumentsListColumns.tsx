import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import { GridColDef } from '@mui/x-data-grid'
import Icon from 'src/@core/components/icon'
import { DocumentItem } from 'src/store/apps/documents'
import StatusChip from 'src/components/common/StatusChip'
import DocumentLinkedChips from 'src/components/documents/DocumentLinkedChips'
import PurchaseCircuitChip from 'src/components/documents/PurchaseCircuitChip'
import DocumentActionsCell, { DocumentActionHandlers, DocumentErpExportOptions } from './DocumentActionsCell'

const formatDocTypeUpper = (type?: string | null) => {
  if (!type) return null

  return type.replace(/_/g, ' ').trim().toUpperCase()
}

const resolveDocumentTypeIcon = (type?: string | null) => {
  const normalized = (type || '').toLowerCase().trim()
  if (normalized.includes('nota_cred') || normalized === 'nc') return 'tabler:file-minus'
  if (normalized.includes('nota_deb') || normalized === 'nd') return 'tabler:file-plus'
  if (normalized.includes('orden_pago') || normalized === 'op') return 'tabler:cash-banknote'
  if (normalized.includes('retencion')) return 'tabler:certificate'
  if (normalized.includes('transferencia') || normalized.includes('deposito')) return 'tabler:arrows-exchange'
  if (normalized.includes('ticket') || normalized.includes('tique')) return 'tabler:ticket'
  if (normalized.startsWith('factura')) return 'tabler:file-invoice'
  if (normalized === 'presupuesto') return 'tabler:file-dollar'
  if (normalized === 'nota_pedido') return 'tabler:clipboard-list'
  if (normalized === 'remito') return 'tabler:truck-delivery'
  if (normalized === 'recibo') return 'tabler:receipt'
  if (normalized === 'orden_compra') return 'tabler:shopping-cart'
  if (normalized === 'orden_servicio') return 'tabler:tool'
  if (normalized === 'contrato') return 'tabler:file-certificate'
  if (normalized === 'legajo') return 'tabler:users'

  return 'tabler:file-type-pdf'
}

export const buildDocumentsColumns = (
  handlers: DocumentActionHandlers,
  erpExport: DocumentErpExportOptions,
  options?: { showPurchaseCircuitColumn?: boolean }
): GridColDef[] => [
    {
      field: 'documentDate',
      headerName: 'Fecha',
      flex: 0.1,
      minWidth: 110,
      renderCell: ({ row }: { row: DocumentItem }) => {
        const dateStr = row.documentDate
          ? row.documentDate
          : new Date(row.createdAt).toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          })

        return (
          <Typography variant='body2' noWrap sx={{ color: 'text.primary' }}>
            {dateStr}
          </Typography>
        )
      }
    },
    {
      field: 'documentType',
      headerName: 'Tipo',
      flex: 0.14,
      minWidth: 140,
      renderCell: ({ row }: { row: DocumentItem }) => {
        const label = formatDocTypeUpper(row.documentType)

        return label ? (
          <Box sx={{ overflow: 'hidden' }}>
            <Typography variant='body2' noWrap sx={{ fontWeight: 700, letterSpacing: 0.3, color: 'text.primary' }}>
              {label}
            </Typography>
            {row.documentNumber && (
              <Typography variant='caption' noWrap sx={{ display: 'block', mt: 0.2, color: 'text.secondary' }}>
                N° {row.documentNumber}
              </Typography>
            )}
          </Box>
        ) : (
          <Typography variant='caption' sx={{ color: 'text.disabled' }}>
            SIN CLASIFICAR
          </Typography>
        )
      }
    },
    {
      field: 'fiscalDirection',
      headerName: 'Operación',
      width: 96,
      minWidth: 92,
      align: 'center',
      headerAlign: 'center',
      renderCell: ({ row }: { row: DocumentItem }) => {
        if (row.fiscalDirection === 'EMITTED') {
          return (
            <Tooltip title='Comprobante emitido por tu empresa'>
              <Chip
                size='small'
                color='info'
                variant='outlined'
                icon={<Icon icon='tabler:arrow-up-right' fontSize={13} />}
                label='Emitido'
                sx={{
                  height: 22,
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  '& .MuiChip-label': { px: 0.7 },
                  '& .MuiChip-icon': { ml: 0.5, mr: -0.25 }
                }}
              />
            </Tooltip>
          )
        }

        if (row.fiscalDirection === 'RECEIVED') {
          return (
            <Tooltip title='Comprobante recibido de un proveedor o tercero'>
              <Chip
                size='small'
                color='warning'
                variant='outlined'
                icon={<Icon icon='tabler:arrow-down-left' fontSize={13} />}
                label='Recibido'
                sx={{
                  height: 22,
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  '& .MuiChip-label': { px: 0.7 },
                  '& .MuiChip-icon': { ml: 0.5, mr: -0.25 }
                }}
              />
            </Tooltip>
          )
        }

        return (
          <Tooltip title='Sin determinar: completá Datos de la Empresa para clasificar'>
            <Typography variant='caption' sx={{ color: 'text.disabled' }}>
              —
            </Typography>
          </Tooltip>
        )
      }
    },
    {
      field: 'linkedSummary',
      headerName: 'Asociado',
      width: 90,
      minWidth: 85,
      align: 'center',
      headerAlign: 'center',
      sortable: false,
      renderCell: ({ row }: { row: DocumentItem }) => (
        <DocumentLinkedChips
          documentType={row.documentType}
          purchaseOrderNumber={row.purchaseOrderNumber}
          linkedSummary={row.linkedSummary}
          linkedCount={row.linkedCount}
          onClick={() => handlers.onViewLinks?.(row)}
        />
      )
    },
    ...(options?.showPurchaseCircuitColumn
      ? [
          {
            field: 'purchaseCircuit',
            headerName: 'Conciliación',
            width: 126,
            minWidth: 118,
            align: 'center' as const,
            headerAlign: 'center' as const,
            sortable: false,
            renderCell: ({ row }: { row: DocumentItem }) => (
              <PurchaseCircuitChip
                circuit={row.purchaseCircuit}
                onClick={() => handlers.onViewLinks?.(row)}
              />
            )
          }
        ]
      : []),
    {
      field: 'issuerName',
      headerName: 'Emisor / Responsable',
      flex: 0.17,
      minWidth: 170,
      renderCell: ({ row }: { row: DocumentItem }) => {
        const issuer = row.issuerName || row.responsiblePerson || '—'
        const details: string[] = []
        if (row.responsiblePerson && row.issuerName && row.responsiblePerson !== row.issuerName) {
          details.push(`Resp: ${row.responsiblePerson}`)
        }
        if (row.issuerTaxId) {
          details.push(`CUIT: ${row.issuerTaxId}`)
        } else if (row.cae) {
          details.push(`CAE: ${row.cae}`)
        }
        const secondaryText = details.join(' · ')

        return (
          <Box sx={{ overflow: 'hidden' }}>
            <Typography
              variant='body2'
              noWrap
              sx={{ fontWeight: issuer !== '—' ? 600 : 400, color: issuer !== '—' ? 'text.primary' : 'text.disabled' }}
            >
              {issuer}
            </Typography>
            {secondaryText ? (
              <Tooltip title={secondaryText}>
                <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
                  {secondaryText}
                </Typography>
              </Tooltip>
            ) : (
              <Typography variant='caption' sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
                Sin datos adicionales
              </Typography>
            )}
          </Box>
        )
      }
    },
    {
      field: 'recipientName',
      headerName: 'Cliente',
      flex: 0.18,
      minWidth: 175,
      renderCell: ({ row }: { row: DocumentItem }) => {
        const clientName =
          row.client?.name ||
          row.recipientName ||
          (row.extractedData?.attributes?.cliente as string) ||
          (row.extractedData?.attributes?.razon_social as string) ||
          '—'

        const address =
          row.deliveryAddress ||
          (row.extractedData?.attributes?.domicilio as string) ||
          (row.extractedData?.attributes?.direccion as string) ||
          (row.extractedData?.attributes?.localidad as string) ||
          ''

        const taxId =
          row.client?.taxId ||
          row.recipientTaxId ||
          (row.extractedData?.attributes?.cuit_cliente as string) ||
          ''
        const subInfo = [address, taxId ? `CUIT: ${taxId}` : ''].filter(Boolean).join(' · ')

        return (
          <Box sx={{ overflow: 'hidden', width: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
              <Typography
                variant='body2'
                noWrap
                sx={{
                  fontWeight: clientName !== '—' ? 600 : 400,
                  color: clientName !== '—' ? 'text.primary' : 'text.disabled'
                }}
              >
                {clientName}
              </Typography>
              {row.client && (
                <Tooltip
                  title={
                    row.client.taxId
                      ? `Vinculado al cliente #${row.client.id} (${row.client.taxId})`
                      : `Vinculado al cliente #${row.client.id} (CUIT/CUIL pendiente)`
                  }
                >
                  <Chip
                    label='Vinculado'
                    size='small'
                    color='primary'
                    variant='outlined'
                    sx={{ height: 18, fontSize: '0.65rem', fontWeight: 600 }}
                  />
                </Tooltip>
              )}
            </Box>
            {subInfo ? (
              <Tooltip title={subInfo}>
                <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
                  {subInfo}
                </Typography>
              </Tooltip>
            ) : (
              <Typography variant='caption' sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
                Sin dirección
              </Typography>
            )}
          </Box>
        )
      }
    },
    {
      field: 'totalAmount',
      headerName: 'Importe',
      flex: 0.13,
      minWidth: 135,
      renderCell: ({ row }: { row: DocumentItem }) => {
        if (row.totalAmount === null || row.totalAmount === undefined) {
          return <Typography variant='body2' color='text.disabled'>—</Typography>
        }
        const curr = row.currency || '$'

        return (
          <Typography variant='body2' noWrap sx={{ fontWeight: 700 }}>
            {curr} {Number(row.totalAmount).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </Typography>
        )
      }
    },

    {
      field: 'originalName',
      headerName: 'PDF',
      width: 82,
      minWidth: 78,
      align: 'center',
      headerAlign: 'center',
      sortable: false,
      renderCell: ({ row }: { row: DocumentItem }) => (
        <Tooltip title={`Previsualizar: ${row.originalName}`}>
          <IconButton
            size='small'
            onClick={() => handlers.onPreview(row)}
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1.25,
              backgroundColor: 'error.main',
              color: 'common.white',
              '&:hover': {
                backgroundColor: 'error.dark',
                color: 'common.white'
              }
            }}
          >
            <Icon icon={resolveDocumentTypeIcon(row.documentType)} fontSize={19} />
          </IconButton>
        </Tooltip>
      )
    },
    {
      field: 'source',
      headerName: 'Origen',
      flex: 0.15,
      minWidth: 165,
      renderCell: ({ row }: { row: DocumentItem }) => {
        const warnings = Array.isArray(row.validationWarnings) ? row.validationWarnings : []
        const hasDuplicate = warnings.some(w => w.code === 'DUPLICATE_FISCAL')
        const warningsTooltip = warnings.map(w => `• ${w.message}`).join('\n')
        const uploaderLabel = row.user
          ? `${row.user.name || ''} ${row.user.lastName || ''}`.trim() ||
            (row.user.username ? `@${row.user.username}` : row.user.email || `Usuario #${row.user.id}`)
          : ''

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
              <Tooltip title={`Originado por usuario: ${uploaderLabel}${row.user?.email ? ` (${row.user.email})` : ''}`}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, maxWidth: 150 }}>
                  <Icon icon='tabler:user' fontSize={13} />
                  <Typography variant='caption' color='text.secondary' noWrap sx={{ fontSize: '0.68rem', fontWeight: 500 }}>
                    {uploaderLabel}
                  </Typography>
                </Box>
              </Tooltip>
            )}
            {row.ftpDeviceName && (
              <Tooltip title={`Impresora / Escáner: ${row.ftpDeviceName}`}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, maxWidth: 150 }}>
                  <Icon icon='tabler:printer' fontSize={13} />
                  <Typography variant='caption' color='text.secondary' noWrap sx={{ fontSize: '0.68rem' }}>
                    {row.ftpDeviceName}
                  </Typography>
                </Box>
              </Tooltip>
            )}
          </Box>
        )
      }
    },

    {
      field: 'validated',
      headerName: 'Validado',
      width: 95,
      minWidth: 90,
      align: 'center',
      headerAlign: 'center',
      renderCell: ({ row }: { row: DocumentItem }) => {
        const isHumanValidated =
          row.status === 'VALIDATED' ||
          (Boolean(row.validatedByUserId) && row.status !== 'REJECTED')

        if (!isHumanValidated) {
          return null
        }

        const validatedTooltip = row.validatedAt
          ? `Validado por usuario el ${new Date(row.validatedAt).toLocaleString('es-AR')}`
          : 'Validado por usuario'

        return (
          <Tooltip title={validatedTooltip}>
            <Box sx={{ color: 'success.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon icon='akar-icons:circle-check-fill' fontSize={20} />
            </Box>
          </Tooltip>
        )
      }
    },
    {
      field: 'actions',
      headerName: 'Acciones',
      flex: 0.12,
      minWidth: erpExport.enabled ? 180 : 145,
      sortable: false,
      renderCell: ({ row }: { row: DocumentItem }) => (
        <DocumentActionsCell row={row} handlers={handlers} erpExport={erpExport} />
      )
    }
  ]
