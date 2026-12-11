import React from 'react'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { Control, Controller } from 'react-hook-form'
import { ClientFormValues } from './clientFormSchema'

type TextFieldName = Exclude<keyof ClientFormValues, 'isActive' | 'roles'>

interface Props {
  control: Control<ClientFormValues>
  name: TextFieldName
  label: string
  placeholder?: string
  /** Columnas que ocupa en pantallas medianas (de 12). */
  sm?: number
  required?: boolean
  type?: string
  multiline?: boolean
  /** Si se indica, el campo es un select con estas opciones (más "vacío"). */
  options?: string[]
  emptyOptionLabel?: string
}

/** Campo del formulario de cliente / proveedor, con su error debajo. */
const ClientFormField = ({
  control,
  name,
  label,
  placeholder,
  sm = 12,
  required = false,
  type,
  multiline = false,
  options,
  emptyOptionLabel = 'Sin especificar'
}: Props) => (
  <Grid size={{ xs: 12, sm }}>
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          value={field.value ?? ''}
          fullWidth
          size='small'
          label={label}
          placeholder={placeholder}
          required={required}
          type={type}
          multiline={multiline}
          rows={multiline ? 2 : undefined}
          select={Boolean(options)}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message}
        >
          {options && <MenuItem value=''>{emptyOptionLabel}</MenuItem>}
          {options?.map(option => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </TextField>
      )}
    />
  </Grid>
)

export default ClientFormField
