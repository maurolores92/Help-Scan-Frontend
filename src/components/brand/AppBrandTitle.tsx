import React from 'react'
import Box, { BoxProps } from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import AdminEditionChip from './AdminEditionChip'

/** Marca base sin la edición: el chip debajo indica si es Admin o Salud. */
const BRAND_NAME = 'HelpScan'

interface AppBrandTitleProps {
  sx?: BoxProps['sx']
}

/** Nombre de la app con el chip "Admin" debajo. Usado junto al logo en los encabezados. */
const AppBrandTitle = ({ sx }: AppBrandTitleProps) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.25, ...sx }}>
    <Typography variant='h6' sx={{ fontWeight: 800, lineHeight: '22px', letterSpacing: '-0.5px' }}>
      {BRAND_NAME}
    </Typography>
    <AdminEditionChip />
  </Box>
)

export default AppBrandTitle
