import React from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Icon from 'src/@core/components/icon'

interface Props {
  search: string
  onSearchChange: (value: string) => void
  statusFilter: string
  onStatusChange: (value: string) => void
  /** Solo en Proveedores: filtrar transportistas ('' todos, 'true' solo transportistas, 'false' sin transportistas). */
  carrierFilter?: string
  onCarrierChange?: (value: string) => void
}

/** Búsqueda y filtros del listado de clientes / proveedores. */
const ClientsFilterBar = ({ search, onSearchChange, statusFilter, onStatusChange, carrierFilter, onCarrierChange }: Props) => (
  <Box sx={{ px: 4, pb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
    <TextField
      size='small'
      placeholder='Buscar por razón social, CUIT/CUIL, email o teléfono...'
      value={search}
      onChange={e => onSearchChange(e.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position='start'>
              <Icon icon='tabler:search' fontSize={18} />
            </InputAdornment>
          ),
          endAdornment: search ? (
            <InputAdornment position='end'>
              <IconButton size='small' onClick={() => onSearchChange('')}>
                <Icon icon='tabler:x' fontSize={16} />
              </IconButton>
            </InputAdornment>
          ) : undefined
        }
      }}
      sx={{ flex: 1, minWidth: 260 }}
    />

    <TextField
      select
      size='small'
      sx={{ minWidth: 160 }}
      label='Estado'
      value={statusFilter}
      onChange={e => onStatusChange(e.target.value)}
    >
      <MenuItem value=''>Todos</MenuItem>
      <MenuItem value='true'>Activos</MenuItem>
      <MenuItem value='false'>Inactivos</MenuItem>
    </TextField>

    {onCarrierChange && (
      <TextField
        select
        size='small'
        sx={{ minWidth: 190 }}
        label='Transportista'
        value={carrierFilter ?? ''}
        onChange={e => onCarrierChange(e.target.value)}
      >
        <MenuItem value=''>Todos</MenuItem>
        <MenuItem value='true'>Solo transportistas</MenuItem>
        <MenuItem value='false'>Sin transportistas</MenuItem>
      </TextField>
    )}
  </Box>
)

export default ClientsFilterBar
