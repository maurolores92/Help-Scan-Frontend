import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { ConciliationLegDocRef } from 'src/store/apps/documents'

/** Celda con los números de comprobante de un requisito del legajo (el primero + "+N" con tooltip). */
const ConciliationLegCell = ({ refs }: { refs: ConciliationLegDocRef[] }) => {
  if (!refs.length) {
    return (
      <Typography variant='caption' color='text.disabled'>
        —
      </Typography>
    )
  }

  const formatRef = (ref: ConciliationLegDocRef) => {
    const num = ref.documentNumber || `#${ref.id}`

    return ref.documentLetter ? `${ref.documentLetter.toUpperCase()} ${num}` : num
  }

  const firstText = formatRef(refs[0])
  const extraCount = refs.length - 1
  const tooltipText = refs.map(r => `${formatRef(r)}${r.documentDate ? ` (${r.documentDate})` : ''}`).join('\n')

  return (
    <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{tooltipText}</span>}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, minWidth: 0 }}>
        <Typography
          variant='body2'
          noWrap
          sx={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.8rem', color: 'text.primary' }}
        >
          {firstText}
        </Typography>
        {extraCount > 0 && (
          <Chip
            size='small'
            label={`+${extraCount}`}
            color='primary'
            variant='outlined'
            sx={{ height: 18, '& .MuiChip-label': { px: 0.6, fontSize: '0.66rem', fontWeight: 700 } }}
          />
        )}
      </Box>
    </Tooltip>
  )
}

export default ConciliationLegCell
