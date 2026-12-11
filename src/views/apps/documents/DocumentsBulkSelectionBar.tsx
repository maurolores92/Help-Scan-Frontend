import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'

interface Props {
  selectedCount: number
  onClear: () => void
  onDelete: () => void
}

/** Barra de acciones masivas sobre los documentos seleccionados en la Bóveda. */
const DocumentsBulkSelectionBar = ({ selectedCount, onClear, onDelete }: Props) => {
  if (selectedCount === 0) return null

  return (
    <Box
      sx={{
        mx: 4,
        mb: 3,
        p: 2,
        px: 3,
        borderRadius: 1,
        bgcolor: theme =>
          theme.palette.mode === 'light' ? 'rgba(234, 84, 85, 0.08)' : 'rgba(234, 84, 85, 0.16)',
        border: 1,
        borderColor: 'error.main',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Chip
          label={selectedCount}
          color='error'
          size='small'
          sx={{ fontWeight: 700 }}
        />
        <Typography variant='body2' sx={{ fontWeight: 600, color: 'error.main' }}>
          {selectedCount === 1
            ? 'documento seleccionado para acción masiva'
            : 'documentos seleccionados para acción masiva'}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Button
          size='small'
          variant='outlined'
          color='secondary'
          onClick={onClear}
        >
          Deseleccionar
        </Button>
        <Button
          size='small'
          variant='contained'
          color='error'
          startIcon={<Icon icon='tabler:trash' />}
          onClick={onDelete}
          sx={{ fontWeight: 600 }}
        >
          Eliminar Seleccionados ({selectedCount})
        </Button>
      </Box>
    </Box>
  )
}

export default DocumentsBulkSelectionBar
