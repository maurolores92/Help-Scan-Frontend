import React from 'react'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormHelperText from '@mui/material/FormHelperText'
import Grid from '@mui/material/Grid'
import Switch from '@mui/material/Switch'
import { Control, Controller } from 'react-hook-form'
import ClientRoleFlags from '../ClientRoleFlags'
import ClientFormField from './ClientFormField'
import ClientFormSection from './ClientFormSection'
import { ClientFormValues } from './clientFormSchema'
import { PAYMENT_TERMS_OPTIONS } from './clientFormOptions'

interface Props {
  control: Control<ClientFormValues>
  /** El switch de activo solo aparece al editar. */
  isEditing: boolean
  singular: string
}

/** 3. Condiciones comerciales y bancarias, roles (cliente / proveedor / transportista) y estado. */
const ClientCommercialFields = ({ control, isEditing, singular }: Props) => (
  <ClientFormSection title='3. Condiciones Comerciales y Bancarias'>
    <ClientFormField control={control} name='paymentTerms' label='Condición de Venta Habitual' sm={6} options={PAYMENT_TERMS_OPTIONS} />
    <ClientFormField control={control} name='cbu' label='CBU / Alias Bancario' placeholder='22 dígitos o alias' sm={6} />
    <ClientFormField control={control} name='notes' label='Observaciones internas' multiline />

    <Grid size={{ xs: 12 }}>
      <Controller
        name='roles'
        control={control}
        render={({ field, fieldState }) => (
          <>
            <ClientRoleFlags value={field.value} onChange={field.onChange} />
            {fieldState.error && <FormHelperText error>{fieldState.error.message}</FormHelperText>}
          </>
        )}
      />
    </Grid>

    {isEditing && (
      <Grid size={{ xs: 12 }}>
        <Controller
          name='isActive'
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
              label={field.value ? `${singular} activo (asociación automática habilitada)` : `${singular} inactivo`}
            />
          )}
        />
      </Grid>
    )}
  </ClientFormSection>
)

export default ClientCommercialFields
