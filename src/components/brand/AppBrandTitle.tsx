import React from 'react'
import Box, { BoxProps } from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import themeConfig from 'src/configs/themeConfig'
import AdminEditionChip from './AdminEditionChip'

interface AppBrandTitleProps {
  sx?: BoxProps['sx']
}

/** Nombre de la app con el chip "Admin" debajo. Usado junto al logo en los encabezados. */
const AppBrandTitle = ({ sx }: AppBrandTitleProps) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.25, ...sx }}>
    <Typography variant='h6' sx={{ fontWeight: 800, lineHeight: '22px', letterSpacing: '-0.5px' }}>
      {themeConfig.templateName}
    </Typography>
    <AdminEditionChip />
  </Box>
)

export default AppBrandTitle
