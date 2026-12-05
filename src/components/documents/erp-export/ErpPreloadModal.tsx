import React, { useMemo } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { DocumentItem } from 'src/store/apps/documents'
import { ErpExportKindConfig } from 'src/views/apps/documents/erp-export/erpExportConfig'
import { buildErpPreloadData } from 'src/views/apps/documents/erp-export/erpPreloadMapper'
import ErpPreloadSection from './ErpPreloadSection'
import ErpPreloadItemsTable from './ErpPreloadItemsTable'

interface ErpPreloadModalProps {
  open: boolean
  doc: DocumentItem
  config: ErpExportKindConfig
  erpLabel: string
  onClose: () => void
  onContinue: () => void
}

/** Vista previa de los datos que quedarían precargados en el ERP para el comprobante. */
export const ErpPreloadModal = ({ open, doc, config, erpLabel, onClose, onContinue }: ErpPreloadModalProps) => {
  const preload = useMemo(() => buildErpPreloadData(doc, config), [config, doc])
  const titleId = `erp-preload-title-${doc.id}`

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth scroll='paper' aria-labelledby={titleId}>
      <DialogTitle id={titleId} sx={{ pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Icon icon={config.icon} fontSize={24} />
          <Typography variant='h6' component='span' sx={{ fontWeight: 700 }}>
            Precarga en {erpLabel}
          </Typography>
          <Chip
            size='small'
            color='warning'
            variant='outlined'
            icon={<Icon icon='tabler:flask' fontSize={14} />}
            label='Modo demo'
          />
        </Box>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 1 }}>
          {`Destino: ${erpLabel} › ${config.erpModule} · Archivo: ${doc.originalName}`}
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        {preload.sections.length === 0 ? (
          <Alert severity='warning'>No hay datos extraídos para precargar. Revisá la validación del comprobante.</Alert>
        ) : (
          <Grid container spacing={3}>
            {preload.sections.map(section => (
              <Grid size={{ xs: 12, md: 6 }} key={section.id}>
                <ErpPreloadSection section={section} />
              </Grid>
            ))}
            {preload.items.length > 0 && (
              <Grid size={{ xs: 12 }}>
                <ErpPreloadItemsTable items={preload.items} />
              </Grid>
            )}
          </Grid>
        )}

        <Alert severity='info' icon={<Icon icon='tabler:info-circle' />} sx={{ mt: 4 }}>
          {`El comprobante quedará en estado "Pendiente de aprobación" en ${erpLabel} para que tu equipo lo revise y lo confirme.`}
        </Alert>
      </DialogContent>

      <DialogActions sx={{ px: 5, py: 3 }}>
        <Button variant='outlined' color='secondary' onClick={onClose}>
          Cancelar
        </Button>
        <Button
          variant='contained'
          color='primary'
          startIcon={<Icon icon='tabler:send' />}
          onClick={onContinue}
          disabled={preload.sections.length === 0}
        >
          Enviar a {erpLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ErpPreloadModal
