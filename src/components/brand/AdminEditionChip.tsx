import React from 'react'
import Chip, { ChipProps } from '@mui/material/Chip'
import Icon from 'src/@core/components/icon'

interface AdminEditionChipProps {
  size?: 'small' | 'medium'
  sx?: ChipProps['sx']
}

/** Chip "Admin" que distingue la edición HelpScan Admin (administrativa) de HelpScan Salud. */
const AdminEditionChip = ({ size = 'small', sx }: AdminEditionChipProps) => (
  <Chip
    label='Admin'
    color='primary'
    size={size}
    icon={<Icon icon='tabler:briefcase' fontSize={size === 'small' ? 13 : 16} />}
    sx={{
      fontWeight: 700,
      letterSpacing: 0.4,
      ...(size === 'small' && { height: 18, fontSize: '0.65rem', '& .MuiChip-label': { px: 0.75 } }),
      ...sx
    }}
  />
)

export default AdminEditionChip
