import React, { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Collapse from '@mui/material/Collapse'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'

const formatValue = (value: unknown) => (typeof value === 'object' ? JSON.stringify(value) : String(value ?? '-'))

/** Datos de la operación: resumen de campos y el JSON completo desplegable. */
const AuditPayloadCard = ({ payload }: { payload: any }) => {
  const [showRawJson, setShowRawJson] = useState<boolean>(false)
  const isPlainObject = typeof payload === 'object' && !Array.isArray(payload)

  return (
    <Card variant='outlined' sx={{ p: 2.5, borderRadius: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700 }}>
          DATOS DE LA OPERACIÓN (PAYLOAD)
        </Typography>
        <Button
          size='small'
          variant='text'
          color='primary'
          onClick={() => setShowRawJson(prev => !prev)}
          startIcon={<Icon icon={showRawJson ? 'tabler:chevron-up' : 'tabler:code'} fontSize={16} />}
        >
          {showRawJson ? 'Ocultar JSON' : 'Ver código JSON'}
        </Button>
      </Box>

      <Collapse in={showRawJson}>
        <Box
          component='pre'
          sx={{
            p: 2,
            mt: 1,
            borderRadius: 1.5,
            backgroundColor: theme => (theme.palette.mode === 'light' ? '#1E1E1E' : '#141414'),
            color: '#4AF626',
            fontSize: '0.75rem',
            fontFamily: 'monospace',
            maxHeight: 240,
            overflowY: 'auto',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-all'
          }}
        >
          {typeof payload === 'object' ? JSON.stringify(payload, null, 2) : String(payload)}
        </Box>
      </Collapse>

      {!showRawJson && isPlainObject && (
        <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
          {Object.entries(payload)
            .slice(0, 8)
            .map(([key, val]) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={key}>
                <Box sx={{ p: 1, borderRadius: 1, border: theme => `1px solid ${theme.palette.divider}` }}>
                  <Typography variant='caption' noWrap sx={{ color: 'text.disabled', display: 'block' }}>
                    {key}:
                  </Typography>
                  <Typography variant='body2' noWrap sx={{ fontWeight: 600 }}>
                    {formatValue(val)}
                  </Typography>
                </Box>
              </Grid>
            ))}
        </Grid>
      )}
    </Card>
  )
}

export default AuditPayloadCard
