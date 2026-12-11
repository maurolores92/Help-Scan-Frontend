import React, { useEffect } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import { yupResolver } from '@hookform/resolvers/yup'
import { useForm } from 'react-hook-form'
import Icon from 'src/@core/components/icon'
import { ClientFormPayload, ClientItem } from 'src/types/apps/clientTypes'
import { COUNTERPARTY_ROLES, CounterpartyRole } from './counterpartyRoles'
import ClientCommercialFields from './client-form/ClientCommercialFields'
import ClientContactFields from './client-form/ClientContactFields'
import ClientFiscalFields from './client-form/ClientFiscalFields'
import { buildClientFormDefaults, ClientFormValues, clientFormSchema, toClientPayload } from './client-form/clientFormSchema'

interface ClientFormDialogProps {
  open: boolean
  client: ClientItem | null
  saving?: boolean
  onClose: () => void
  onSubmit: (payload: ClientFormPayload, id?: number) => Promise<void>
  defaultRole?: CounterpartyRole
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Alta y edición de un cliente / proveedor (la misma contraparte, con sus roles). */
export const ClientFormDialog: React.FC<ClientFormDialogProps> = ({
  open,
  client,
  saving = false,
  onClose,
  onSubmit,
  defaultRole = 'customer'
}) => {
  const singular = capitalize(COUNTERPARTY_ROLES[defaultRole].singular)
  const { control, handleSubmit, reset } = useForm<ClientFormValues>({
    defaultValues: buildClientFormDefaults(client, defaultRole),
    resolver: yupResolver(clientFormSchema)
  })

  useEffect(() => {
    if (open) reset(buildClientFormDefaults(client, defaultRole))
  }, [open, client, defaultRole, reset])

  const submit = (values: ClientFormValues) => onSubmit(toClientPayload(values), client?.id)

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='md'>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Icon icon={client ? 'tabler:user-edit' : 'tabler:user-plus'} fontSize={22} />
          <span>{client ? `Editar ${singular} #${client.id}` : `Nuevo ${singular}`}</span>
        </DialogTitle>

        <DialogContent dividers>
          <Alert severity='info' sx={{ mb: 3 }}>
            Solo <strong>Razón Social / Nombre</strong> es obligatorio. Si cargás un <strong>CUIT / CUIL</strong>, se
            vincularán automáticamente sus facturas y recibos; si aún está pendiente, podés completarlo más tarde.
          </Alert>

          <ClientFiscalFields control={control} />
          <Divider sx={{ my: 2 }} />
          <ClientContactFields control={control} />
          <Divider sx={{ my: 2 }} />
          <ClientCommercialFields control={control} isEditing={Boolean(client)} singular={singular} />
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant='outlined' color='secondary' onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button
            type='submit'
            variant='contained'
            color='primary'
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:device-floppy' />}
          >
            {saving ? 'Guardando...' : client ? 'Guardar Cambios' : `Crear ${singular}`}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default ClientFormDialog
