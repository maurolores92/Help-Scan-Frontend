import React from 'react'
import Box from '@mui/material/Box'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import Typography from '@mui/material/Typography'

export interface ClientRoleFlagsValue {
  isCustomer: boolean
  isSupplier: boolean
  isCarrier: boolean
}

interface Props {
  value: ClientRoleFlagsValue
  onChange: (value: ClientRoleFlagsValue) => void
}

/** Qué es la contraparte para la empresa: cliente, proveedor y/o transportista. */
const ClientRoleFlags = ({ value, onChange }: Props) => {
  const toggle = (key: keyof ClientRoleFlagsValue) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...value, [key]: e.target.checked }
    // Un transportista siempre nos factura: se marca también como proveedor
    if (key === 'isCarrier' && e.target.checked) next.isSupplier = true

    onChange(next)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <FormControlLabel
        control={<Switch checked={value.isCustomer} onChange={toggle('isCustomer')} />}
        label='Es cliente (le emitimos comprobantes)'
      />
      <FormControlLabel
        control={<Switch checked={value.isSupplier} onChange={toggle('isSupplier')} />}
        label='Es proveedor (nos emite comprobantes)'
      />
      <FormControlLabel
        control={<Switch checked={value.isCarrier} onChange={toggle('isCarrier')} />}
        label='Es transportista (flete / logística)'
      />
      <Typography variant='caption' sx={{ color: 'text.secondary', pl: 6 }}>
        Sus facturas cuentan como "Factura de transporte" en las conciliaciones.
      </Typography>
    </Box>
  )
}

export default ClientRoleFlags
