import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'

interface Props {
  canManage: boolean
  onCreate: () => void
}

/** Sin conciliaciones configuradas: no hay ninguna precargada, cada empresa crea las suyas. */
const ConciliationTemplatesEmptyState = ({ canManage, onCreate }: Props) => (
  <Card>
    <CardContent sx={{ py: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
      <Box sx={{ mb: 3, color: 'text.secondary' }}>
        <Icon icon='tabler:git-merge' fontSize={48} />
      </Box>
      <Typography variant='h6' sx={{ mb: 1 }}>
        Todavía no hay conciliaciones
      </Typography>
      <Typography variant='body2' sx={{ color: 'text.secondary', mb: canManage ? 4 : 0, maxWidth: 480 }}>
        Creá una conciliación por cada circuito que quieras controlar, por ejemplo Orden de Compra + Remito + Factura.
        Los documentos asociados que la completen aparecerán bajo su botón en Documentos.
      </Typography>
      {canManage && (
        <Button variant='contained' startIcon={<Icon icon='tabler:plus' />} onClick={onCreate}>
          Crear la primera conciliación
        </Button>
      )}
    </CardContent>
  </Card>
)

export default ConciliationTemplatesEmptyState
