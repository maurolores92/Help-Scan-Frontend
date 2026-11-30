import React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { ErpPreloadSection as ErpPreloadSectionData } from 'src/views/apps/documents/erp-export/erpPreloadMapper'

interface ErpPreloadSectionProps {
  section: ErpPreloadSectionData
}

/** Bloque "etiqueta → valor" de una sección de la precarga en el ERP. */
export const ErpPreloadSection = ({ section }: ErpPreloadSectionProps) => (
  <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 3, height: '100%' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
      <Icon icon={section.icon} fontSize={18} />
      <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
        {section.title}
      </Typography>
    </Box>
    <Box
      component='dl'
      sx={{ m: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', rowGap: 1, columnGap: 2 }}
    >
      {section.rows.map(row => (
        <React.Fragment key={`${section.id}-${row.label}`}>
          <Typography component='dt' variant='body2' sx={{ color: 'text.secondary' }}>
            {row.label}
          </Typography>
          <Typography component='dd' variant='body2' sx={{ m: 0, fontWeight: 600, wordBreak: 'break-word' }}>
            {row.value}
          </Typography>
        </React.Fragment>
      ))}
    </Box>
  </Box>
)

export default ErpPreloadSection
