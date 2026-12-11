import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import Icon from 'src/@core/components/icon'

export type DocumentDownloadOption = 'single' | 'merged' | 'zip'

export interface DocumentBundleItemPreview {
  id: number
  documentType: string | null
  documentLetter: string | null
  documentNumber: string | null
  documentDate: string | null
  originalName: string
  administrativeFileName: string
  order: number
  isCurrent: boolean
}

export interface DocumentBundlePreviewInfo {
  documentId: number
  hasAssociations: boolean
  isCompleteConciliation: boolean
  /** Nombres de las conciliaciones que el comprobante tiene completas. */
  completedConciliations?: string[]
  totalDocuments: number
  singleFileName: string
  mergedFileName: string
  zipFileName: string
  documents: DocumentBundleItemPreview[]
}

interface DocumentBundleDownloadDialogProps {
  open: boolean
  bundleInfo: DocumentBundlePreviewInfo | null
  downloadingMode: DocumentDownloadOption | null
  onClose: () => void
  onSelectMode: (mode: DocumentDownloadOption) => void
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
  certificado_retencion: 'Retención',
  presupuesto: 'Presupuesto',
  nota_pedido: 'Nota de Pedido'
}

function formatDocTypeLabel(type?: string | null, letter?: string | null): string {
  const key = String(type || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
  const base = DOC_TYPE_LABELS[key] || (type ? type.replace(/_/g, ' ') : 'Documento')
  return letter ? `${base} ${letter.toUpperCase()}` : base
}

export const DocumentBundleDownloadDialog: React.FC<DocumentBundleDownloadDialogProps> = ({
  open,
  bundleInfo,
  downloadingMode,
  onClose,
  onSelectMode
}) => {
  const isBusy = Boolean(downloadingMode)
  const associatedCount = bundleInfo ? Math.max(0, bundleInfo.totalDocuments - 1) : 0

  return (
    <Dialog
      open={open}
      onClose={isBusy ? undefined : onClose}
      fullWidth
      maxWidth='sm'
      slotProps={{ paper: {
        sx: { borderRadius: 2 }
      } }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          pb: 1.5
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
          <Box
            sx={theme => ({
              width: 40,
              height: 40,
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              backgroundColor: alpha(theme.palette.primary.main, 0.12),
              color: theme.palette.primary.main
            })}
          >
            <Icon icon='tabler:files' fontSize={22} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant='h6' sx={{ fontWeight: 600, lineHeight: 1.25 }}>
              Descargar comprobantes asociados
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
              {(bundleInfo?.completedConciliations ?? []).map(name => (
                <Chip
                  key={name}
                  size='small'
                  color='success'
                  variant='outlined'
                  icon={<Icon icon='tabler:circle-check' fontSize={14} />}
                  label={`${name} completa`}
                  sx={{ height: 22, '& .MuiChip-label': { fontSize: '0.72rem', fontWeight: 600 } }}
                />
              ))}
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                {bundleInfo?.totalDocuments || 0} comprobantes en el circuito ({associatedCount}{' '}
                {associatedCount === 1 ? 'asociado' : 'asociados'})
              </Typography>
            </Box>
          </Box>
        </Box>
        <IconButton size='small' onClick={onClose} disabled={isBusy}>
          <Icon icon='tabler:x' />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 2.5, pb: 2 }}>
        <Typography variant='body2' sx={{ color: 'text.secondary', mb: 2 }}>
          Este comprobante está vinculado con otros documentos. Elegí cómo querés descargarlos:
        </Typography>

        {bundleInfo && bundleInfo.documents.length > 0 && (
          <Box
            sx={theme => ({
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
              mb: 3,
              maxHeight: 220,
              overflowY: 'auto',
              backgroundColor: theme.palette.background.paper
            })}
          >
            {bundleInfo.documents.map((item, idx) => (
              <React.Fragment key={item.id}>
                {idx > 0 && <Divider />}
                <Box
                  sx={theme => ({
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    px: 2,
                    py: 1.35,
                    backgroundColor: item.isCurrent
                      ? alpha(theme.palette.primary.main, 0.05)
                      : 'transparent'
                  })}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                    <Box
                      sx={theme => ({
                        width: 28,
                        height: 28,
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        backgroundColor: item.isCurrent
                          ? alpha(theme.palette.primary.main, 0.14)
                          : alpha(theme.palette.text.primary, 0.06),
                        color: item.isCurrent ? theme.palette.primary.main : theme.palette.text.secondary
                      })}
                    >
                      {String(item.order).padStart(2, '0')}
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant='subtitle2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {formatDocTypeLabel(item.documentType, item.documentLetter)}
                        </Typography>
                        {item.isCurrent && (
                          <Chip
                            size='small'
                            label='Actual'
                            color='primary'
                            variant='outlined'
                            sx={{ height: 20, '& .MuiChip-label': { px: 0.75, fontSize: '0.7rem', fontWeight: 600 } }}
                          />
                        )}
                      </Box>
                      {item.documentNumber && (
                        <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mt: 0.2 }}>
                          Nº {item.documentNumber}
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  {item.documentDate && (
                    <Typography
                      variant='caption'
                      sx={{
                        color: 'text.secondary',
                        whiteSpace: 'nowrap',
                        fontWeight: 500
                      }}
                    >
                      {item.documentDate}
                    </Typography>
                  )}
                </Box>
              </React.Fragment>
            ))}
          </Box>
        )}

        <Stack spacing={1.25}>
          <Button
            fullWidth
            variant='contained'
            color='primary'
            disabled={isBusy}
            onClick={() => onSelectMode('merged')}
            sx={{
              py: 1.25,
              borderRadius: 1.5,
              textTransform: 'none',
              fontWeight: 600
            }}
            startIcon={
              downloadingMode === 'merged' ? (
                <CircularProgress size={18} color='inherit' />
              ) : (
                <Icon icon='tabler:file-stack' fontSize={20} />
              )
            }
          >
            Todos en un solo PDF ({bundleInfo?.totalDocuments || 0} comprobantes)
          </Button>

          <Button
            fullWidth
            variant='outlined'
            color='primary'
            disabled={isBusy}
            onClick={() => onSelectMode('zip')}
            sx={{
              py: 1.25,
              borderRadius: 1.5,
              textTransform: 'none',
              fontWeight: 600
            }}
            startIcon={
              downloadingMode === 'zip' ? (
                <CircularProgress size={18} color='inherit' />
              ) : (
                <Icon icon='tabler:file-zip' fontSize={20} />
              )
            }
          >
            Archivos separados (.zip)
          </Button>

          <Button
            fullWidth
            variant='outlined'
            color='secondary'
            disabled={isBusy}
            onClick={() => onSelectMode('single')}
            sx={{
              py: 1.2,
              borderRadius: 1.5,
              textTransform: 'none',
              fontWeight: 600
            }}
            startIcon={
              downloadingMode === 'single' ? (
                <CircularProgress size={18} color='inherit' />
              ) : (
                <Icon icon='tabler:file-text' fontSize={20} />
              )
            }
          >
            Solo este documento
          </Button>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color='secondary' disabled={isBusy}>
          Cancelar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DocumentBundleDownloadDialog
