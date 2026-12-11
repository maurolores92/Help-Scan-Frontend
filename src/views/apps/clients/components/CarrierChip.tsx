import React from 'react'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'

/** Marca de proveedor transportista: sus facturas cuentan como "factura de transporte" en las conciliaciones. */
const CarrierChip = () => (
  <Tooltip title='Transportista: sus facturas cuentan como factura de transporte en las conciliaciones'>
    <Chip
      size='small'
      color='info'
      variant='outlined'
      icon={<Icon icon='tabler:truck' fontSize={14} />}
      label='Transportista'
      sx={{ height: 20, flexShrink: 0, '& .MuiChip-label': { fontSize: '0.68rem', fontWeight: 600, px: 0.75 } }}
    />
  </Tooltip>
)

export default CarrierChip
