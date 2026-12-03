import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Collapse from '@mui/material/Collapse'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import Icon from 'src/@core/components/icon'
import StatusChip from 'src/components/common/StatusChip'
import { ConciliationGroupItem, ConciliationLegDocRef, DocumentItem } from 'src/store/apps/documents'
import DocumentActionsCell, {
  DocumentActionHandlers,
  DocumentErpExportOptions
} from 'src/views/apps/documents/DocumentActionsCell'

interface ConciliatedCircuitRowProps {
  group: ConciliationGroupItem
  expanded: boolean
  onToggleExpand: () => void
  onDownloadBundle: (group: ConciliationGroupItem) => void
  onPreviewDoc: (doc: DocumentItem) => void
  onViewLinks?: (doc: DocumentItem) => void
  onValidateDoc?: (doc: DocumentItem) => void
  onDeleteDoc?: (doc: DocumentItem) => void
  onExportToErp?: (doc: DocumentItem) => void
  erpExport?: DocumentErpExportOptions
}

const DOC_TYPE_LABELS: Record<string, string> = {
  orden_compra: 'Orden de Compra',
  remito: 'Remito',
  factura: 'Factura',
  ticket_fiscal: 'Ticket Fiscal',
  nota_credito: 'Nota de Crédito',
  nota_debito: 'Nota de Débito',
  recibo: 'Recibo',
  orden_pago: 'Orden de Pago',
  transferencia_pago: 'Transferencia',
  certificado_retencion: 'Retención'
}

const formatTypeLabel = (type?: string | null, letter?: string | null) => {
  const key = String(type || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
  const label = DOC_TYPE_LABELS[key] || (type ? type.replace(/_/g, ' ').toUpperCase() : 'DOCUMENTO')

  return letter ? `${label} ${letter.toUpperCase()}` : label
}

const formatShortDate = (iso?: string | null) => {
  if (!iso) return '—'
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) return iso.slice(0, 10)

  return dt.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const renderLegNumbersCell = (
  refs: ConciliationLegDocRef[],
  options?: { includeLetter?: boolean }
) => {
  if (!refs.length) {
    return (
      <Typography variant='caption' color='text.disabled'>
        —
      </Typography>
    )
  }

  const formatRef = (ref: ConciliationLegDocRef) => {
    const num = ref.documentNumber || `#${ref.id}`

    return options?.includeLetter && ref.documentLetter ? `${ref.documentLetter.toUpperCase()} ${num}` : num
  }

  const firstText = formatRef(refs[0])
  const extraCount = refs.length - 1
  const tooltipText = refs.map(r => `${formatRef(r)}${r.documentDate ? ` (${r.documentDate})` : ''}`).join('\n')

  return (
    <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{tooltipText}</span>}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, minWidth: 0 }}>
        <Typography
          variant='body2'
          noWrap
          sx={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.8rem', color: 'text.primary' }}
        >
          {firstText}
        </Typography>
        {extraCount > 0 && (
          <Chip
            size='small'
            label={`+${extraCount}`}
            color='primary'
            variant='outlined'
            sx={{ height: 18, '& .MuiChip-label': { px: 0.6, fontSize: '0.66rem', fontWeight: 700 } }}
          />
        )}
      </Box>
    </Tooltip>
  )
}

export const ConciliatedCircuitRow: React.FC<ConciliatedCircuitRowProps> = ({
  group,
  expanded,
  onToggleExpand,
  onDownloadBundle,
  onPreviewDoc,
  onViewLinks,
  onValidateDoc,
  onDeleteDoc,
  onExportToErp,
  erpExport
}) => {
  const primaryDoc =
    group.documents.find(d => d.id === group.primaryDocumentId) || group.documents[0]

  const primarySource = group.sources[0]
  const extraSourcesCount = Math.max(0, group.sources.length - 1)
  const sourcesTooltip = group.sources
    .map(s => [s.source, s.uploaderLabel, s.ftpDeviceName].filter(Boolean).join(' · '))
    .join('\n')

  const subHandlers: DocumentActionHandlers | null =
    onValidateDoc && onDeleteDoc && onExportToErp
      ? {
          onPreview: onPreviewDoc,
          onViewLinks,
          onValidate: onValidateDoc,
          onDelete: onDeleteDoc,
          onExportToErp
        }
      : null

  return (
    <>
      <TableRow
        hover
        sx={theme => ({
          backgroundColor: expanded ? alpha(theme.palette.primary.main, 0.04) : 'transparent',
          '& > td': { borderBottom: expanded ? 'none' : undefined }
        })}
      >
        {/* Expandir */}
        <TableCell sx={{ width: 46, pr: 0 }}>
          <Tooltip title={expanded ? 'Contraer comprobantes' : `Ver ${group.documentsCount} comprobantes del legajo`}>
            <IconButton size='small' onClick={onToggleExpand} color={expanded ? 'primary' : 'default'}>
              <Icon icon={expanded ? 'tabler:chevron-down' : 'tabler:chevron-right'} fontSize={19} />
            </IconButton>
          </Tooltip>
        </TableCell>

        {/* Fecha de conciliación */}
        <TableCell sx={{ whiteSpace: 'nowrap' }}>
          <Tooltip
            title={
              group.conciliationDate
                ? `Conciliado el ${new Date(group.conciliationDate).toLocaleString('es-AR')}`
                : 'Fecha de conciliación'
            }
          >
            <Box>
              <Typography variant='body2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                {formatShortDate(group.conciliationDate)}
              </Typography>
              <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
                {group.documentsCount} docs{group.extraDocsCount > 0 ? ` (+${group.extraDocsCount})` : ''}
              </Typography>
            </Box>
          </Tooltip>
        </TableCell>

        {/* Emisor */}
        <TableCell sx={{ maxWidth: 190 }}>
          <Tooltip title={group.issuerName || '—'}>
            <Typography variant='body2' noWrap sx={{ fontWeight: 600, color: 'text.primary' }}>
              {group.issuerName || '—'}
            </Typography>
          </Tooltip>
          {group.issuerTaxId && (
            <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
              CUIT: {group.issuerTaxId}
            </Typography>
          )}
        </TableCell>

        {/* Receptor */}
        <TableCell sx={{ maxWidth: 190 }}>
          <Tooltip title={group.recipientName || '—'}>
            <Typography variant='body2' noWrap sx={{ fontWeight: 600, color: 'text.primary' }}>
              {group.recipientName || '—'}
            </Typography>
          </Tooltip>
          {group.recipientTaxId && (
            <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
              CUIT: {group.recipientTaxId}
            </Typography>
          )}
        </TableCell>

        {/* Nº de Orden */}
        <TableCell sx={{ maxWidth: 145 }}>{renderLegNumbersCell(group.legs.orders)}</TableCell>

        {/* Nº de Remito */}
        <TableCell sx={{ maxWidth: 155 }}>{renderLegNumbersCell(group.legs.deliveries)}</TableCell>

        {/* Nº de Factura */}
        <TableCell sx={{ maxWidth: 165 }}>
          {renderLegNumbersCell(group.legs.invoices, { includeLetter: true })}
        </TableCell>

        {/* PDF */}
        <TableCell align='center' sx={{ width: 68 }}>
          {primaryDoc && (
            <Tooltip title={`Previsualizar legajo (${primaryDoc.originalName})`}>
              <IconButton
                size='small'
                onClick={() => onPreviewDoc(primaryDoc)}
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 1.25,
                  backgroundColor: 'error.main',
                  color: 'common.white',
                  '&:hover': { backgroundColor: 'error.dark', color: 'common.white' }
                }}
              >
                <Icon icon='tabler:file-type-pdf' fontSize={19} />
              </IconButton>
            </Tooltip>
          )}
        </TableCell>

        {/* Origen */}
        <TableCell sx={{ maxWidth: 165 }}>
          {primarySource ? (
            <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{sourcesTooltip}</span>}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.35 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'nowrap' }}>
                  <StatusChip status={primarySource.source} sx={{ height: 18, fontSize: '0.65rem' }} />
                  {extraSourcesCount > 0 && (
                    <Chip
                      size='small'
                      variant='outlined'
                      label={`+${extraSourcesCount}`}
                      sx={{ height: 18, '& .MuiChip-label': { px: 0.5, fontSize: '0.64rem' } }}
                    />
                  )}
                </Box>
                {primarySource.uploaderLabel && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, maxWidth: 145 }}>
                    <Icon icon='tabler:user' fontSize={13} />
                    <Typography variant='caption' color='text.secondary' noWrap sx={{ fontSize: '0.68rem' }}>
                      {primarySource.uploaderLabel}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Tooltip>
          ) : (
            <Typography variant='caption' color='text.disabled'>
              —
            </Typography>
          )}
        </TableCell>

        {/* Validado */}
        <TableCell align='center' sx={{ width: 92 }}>
          {group.allValidated ? (
            <Tooltip
              title={
                group.latestValidatedAt
                  ? `Todos los comprobantes validados (${group.validatedCount}/${group.totalCount}) · Última validación: ${new Date(group.latestValidatedAt).toLocaleString('es-AR')}`
                  : `Todos los comprobantes validados (${group.validatedCount}/${group.totalCount})`
              }
            >
              <Box sx={{ color: 'success.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon icon='akar-icons:circle-check-fill' fontSize={20} />
              </Box>
            </Tooltip>
          ) : (
            <Tooltip
              title={`${group.validatedCount} de ${group.totalCount} comprobantes validados. Expandí la fila para validar los pendientes.`}
            >
              <Chip
                size='small'
                color={group.validatedCount > 0 ? 'warning' : 'default'}
                variant='outlined'
                label={`${group.validatedCount}/${group.totalCount}`}
                sx={{ height: 22, fontSize: '0.7rem', fontWeight: 700 }}
              />
            </Tooltip>
          )}
        </TableCell>

        {/* Acciones */}
        <TableCell align='center' sx={{ whiteSpace: 'nowrap', width: 130 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.35 }}>
            <Tooltip title='Descargar legajo completo (PDF unido o .zip)'>
              <IconButton size='small' color='primary' onClick={() => onDownloadBundle(group)}>
                <Icon icon='tabler:download' fontSize={19} />
              </IconButton>
            </Tooltip>
            {primaryDoc && onViewLinks && (
              <Tooltip title='Ver asociaciones del circuito'>
                <IconButton size='small' color='success' onClick={() => onViewLinks(primaryDoc)}>
                  <Icon icon='tabler:link' fontSize={19} />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title={expanded ? 'Ocultar comprobantes' : 'Desplegar comprobantes'}>
              <IconButton size='small' color='secondary' onClick={onToggleExpand}>
                <Icon icon={expanded ? 'tabler:eye-off' : 'tabler:list-details'} fontSize={19} />
              </IconButton>
            </Tooltip>
          </Box>
        </TableCell>
      </TableRow>

      {/* Fila expandida con todos los comprobantes del legajo */}
      <TableRow>
        <TableCell colSpan={11} sx={{ py: 0, px: 0, borderBottom: expanded ? undefined : 'none' }}>
          <Collapse in={expanded} timeout='auto' unmountOnExit>
            <Box
              sx={theme => ({
                mx: 2.5,
                my: 1.5,
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
                backgroundColor: theme.palette.background.paper,
                overflow: 'hidden'
              })}
            >
              <Box
                sx={theme => ({
                  px: 2,
                  py: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                  backgroundColor: alpha(theme.palette.primary.main, 0.04)
                })}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Icon icon='tabler:hierarchy-2' fontSize={16} />
                  <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.primary' }}>
                    Comprobantes de esta conciliación ({group.documentsCount})
                  </Typography>
                  {group.totalInvoicedAmount !== null && (
                    <Chip
                      size='small'
                      variant='outlined'
                      color='primary'
                      label={`Total facturado: ${group.currency || '$'} ${group.totalInvoicedAmount.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
                      sx={{ height: 20, '& .MuiChip-label': { fontSize: '0.68rem', fontWeight: 600 } }}
                    />
                  )}
                </Box>
              </Box>
              <Divider />
              <Table size='small'>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: 44 }}>#</TableCell>
                    <TableCell>Comprobante</TableCell>
                    <TableCell>Número</TableCell>
                    <TableCell>Fecha</TableCell>
                    <TableCell>Importe</TableCell>
                    <TableCell align='center'>PDF</TableCell>
                    <TableCell>Origen</TableCell>
                    <TableCell align='center'>Validado</TableCell>
                    <TableCell align='right'>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {group.documents.map((doc, idx) => {
                    const isValidated =
                      doc.status === 'VALIDATED' ||
                      (Boolean(doc.validatedByUserId) && doc.status !== 'REJECTED')

                    return (
                      <TableRow key={doc.id} hover>
                        <TableCell>
                          <Typography variant='caption' sx={{ fontFamily: 'monospace', fontWeight: 700, color: 'text.secondary' }}>
                            {String(idx + 1).padStart(2, '0')}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant='body2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                            {formatTypeLabel(doc.documentType, doc.documentLetter)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant='body2' sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                            {doc.documentNumber || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          <Typography variant='body2'>{formatShortDate(doc.documentDate || doc.createdAt)}</Typography>
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          {doc.totalAmount !== null && doc.totalAmount !== undefined ? (
                            <Typography variant='body2' sx={{ fontWeight: 600 }}>
                              {doc.currency || '$'} {Number(doc.totalAmount).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                            </Typography>
                          ) : (
                            <Typography variant='caption' color='text.disabled'>
                              —
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align='center'>
                          <Tooltip title={`Previsualizar: ${doc.originalName}`}>
                            <IconButton
                              size='small'
                              onClick={() => onPreviewDoc(doc)}
                              sx={{
                                width: 28,
                                height: 28,
                                borderRadius: 1,
                                backgroundColor: 'error.main',
                                color: 'common.white',
                                '&:hover': { backgroundColor: 'error.dark', color: 'common.white' }
                              }}
                            >
                              <Icon icon='tabler:file-type-pdf' fontSize={16} />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <StatusChip status={doc.source} sx={{ height: 18, fontSize: '0.65rem' }} />
                        </TableCell>
                        <TableCell align='center'>
                          {isValidated ? (
                            <Tooltip title='Validado por usuario'>
                              <Box sx={{ color: 'success.main', display: 'flex', justifyContent: 'center' }}>
                                <Icon icon='akar-icons:circle-check-fill' fontSize={18} />
                              </Box>
                            </Tooltip>
                          ) : (
                            <StatusChip status={doc.status} sx={{ height: 18, fontSize: '0.64rem' }} />
                          )}
                        </TableCell>
                        <TableCell align='right'>
                          {subHandlers && erpExport ? (
                            <Box sx={{ display: 'inline-flex', justifyContent: 'flex-end' }}>
                              <DocumentActionsCell row={doc} handlers={subHandlers} erpExport={erpExport} />
                            </Box>
                          ) : (
                            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3 }}>
                              <Tooltip title='Ver PDF'>
                                <IconButton size='small' color='primary' onClick={() => onPreviewDoc(doc)}>
                                  <Icon icon='tabler:eye' fontSize={18} />
                                </IconButton>
                              </Tooltip>
                              {onViewLinks && (
                                <Tooltip title='Asociaciones'>
                                  <IconButton size='small' color='success' onClick={() => onViewLinks(doc)}>
                                    <Icon icon='tabler:link' fontSize={18} />
                                  </IconButton>
                                </Tooltip>
                              )}
                              {onValidateDoc && (
                                <Tooltip title='Validar / Ficha OCR'>
                                  <IconButton size='small' color='warning' onClick={() => onValidateDoc(doc)}>
                                    <Icon icon='tabler:forms' fontSize={18} />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Box>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  )
}

export default ConciliatedCircuitRow
