import React from 'react'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormHelperText from '@mui/material/FormHelperText'
import FormLabel from '@mui/material/FormLabel'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import { Control, Controller } from 'react-hook-form'
import { ConciliationTemplateFormValues } from '../utils/conciliationTemplateForm'

interface Props {
  control: Control<ConciliationTemplateFormValues>
}

/** Módulo de la conciliación: define dónde se ve (Proveedores o Clientes) y si requiere aprobación. */
const CircuitScopeField = ({ control }: Props) => (
  <Controller
    name='circuitScope'
    control={control}
    render={({ field, fieldState }) => (
      <FormControl error={Boolean(fieldState.error)}>
        <FormLabel id='circuit-scope-label'>Módulo</FormLabel>
        <RadioGroup row aria-labelledby='circuit-scope-label' {...field}>
          <FormControlLabel value='purchases' control={<Radio />} label='Compras (se ve en Proveedores)' />
          <FormControlLabel value='sales' control={<Radio />} label='Ventas (se ve en Clientes)' />
        </RadioGroup>
        <FormHelperText>
          {fieldState.error?.message ??
            'Las conciliaciones de Ventas pasan por "Por Aprobar" hasta que una persona las valide.'}
        </FormHelperText>
      </FormControl>
    )}
  />
)

export default CircuitScopeField
