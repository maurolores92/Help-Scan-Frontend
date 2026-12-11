import React from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import Icon from 'src/@core/components/icon'
import AuditActorCard from './AuditActorCard'
import AuditPayloadCard from './AuditPayloadCard'
import AuditSummaryCard from './AuditSummaryCard'
import { parseAuditPayload } from '../utils/auditFormatters'

interface Props {
  open: boolean
  onClose: () => void
  audit: any | null
}

const sectionTitleSx = { color: 'text.secondary', fontWeight: 700, mb: 1.5, display: 'block' }

export const AuditDetailModal = ({ open, onClose, audit }: Props) => {
  if (!audit) return null

  const payload = parseAuditPayload(audit.payload)

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
      <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ display: 'flex', p: 1, borderRadius: 2, backgroundColor: 'rgba(156, 39, 176, 0.12)', color: '#9C27B0' }}>
            <Icon icon='tabler:file-search' fontSize={24} />
          </Box>
          <Box>
            <Typography variant='h6' sx={{ fontWeight: 700 }}>
              Detalle de Auditoría #{audit.id}
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              Registro de trazabilidad y tareas del sistema
            </Typography>
          </Box>
        </Box>
        <IconButton size='small' onClick={onClose} aria-label='Cerrar'>
          <Icon icon='tabler:x' fontSize={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 4 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <AuditSummaryCard audit={audit} />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <AuditActorCard audit={audit} payload={payload} />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Card variant='outlined' sx={{ p: 2.5, borderRadius: 2, height: '100%' }}>
              <Typography variant='caption' sx={sectionTitleSx}>
                INFORMACIÓN DE CONEXIÓN
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  Dirección IP:
                </Typography>
                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                  {audit.ipAddress || 'Interna / No registrada'}
                </Typography>
              </Box>
            </Card>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Card variant='outlined' sx={{ p: 2.5, borderRadius: 2 }}>
              <Typography variant='caption' sx={{ ...sectionTitleSx, mb: 1 }}>
                DESCRIPCIÓN DE LA TAREA REALIZADA
              </Typography>
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1.5,
                  backgroundColor: theme => (theme.palette.mode === 'light' ? '#F4F5FA' : '#2F3349'),
                  borderLeft: '4px solid #9C27B0'
                }}
              >
                <Typography variant='body2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {audit.description || 'Sin descripción detallada'}
                </Typography>
              </Box>
            </Card>
          </Grid>

          {payload && (
            <Grid size={{ xs: 12 }}>
              <AuditPayloadCard payload={payload} />
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 4, py: 2.5 }}>
        <Button variant='contained' color='primary' onClick={onClose} sx={{ px: 4, fontWeight: 700 }}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AuditDetailModal
