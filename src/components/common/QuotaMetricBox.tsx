import React, { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'

interface QuotaMetricBoxProps {
  icon: string
  title: string
  /** Contenido a la derecha del título (chip, período, etc.). */
  aside?: ReactNode
  children: ReactNode
}

/** Recuadro de una métrica de consumo del plan: ícono, título y su barra o detalle. */
const QuotaMetricBox = ({ icon, title, aside, children }: QuotaMetricBoxProps) => (
  <Box sx={{ p: 3, borderRadius: 1.5, border: 1, borderColor: 'divider', height: '100%' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mb: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Icon icon={icon} fontSize={20} />
        <Typography variant='body2' sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
      </Box>
      {aside}
    </Box>
    {children}
  </Box>
)

export default QuotaMetricBox
