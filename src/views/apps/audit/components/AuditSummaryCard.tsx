import React from 'react'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import CustomChip from 'src/@core/components/mui/chip'
import { actionColors, actionLabels, formatEntityCategory, splitDateAndTime } from '../utils/auditFormatters'

interface SummaryItemProps {
  label: string
  children: React.ReactNode
}

const SummaryItem = ({ label, children }: SummaryItemProps) => (
  <Grid size={{ xs: 12, sm: 3 }}>
    <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
      {label}
    </Typography>
    {children}
  </Grid>
)

/** Resumen de la operación auditada: acción, categoría, registro afectado y fecha. */
const AuditSummaryCard = ({ audit }: { audit: any }) => {
  const { date, time } = splitDateAndTime(audit.createdAt)

  return (
    <Card
      variant='outlined'
      sx={{
        p: 2.5,
        borderRadius: 2,
        backgroundColor: theme =>
          theme.palette.mode === 'light' ? 'rgba(156, 39, 176, 0.03)' : 'rgba(156, 39, 176, 0.08)'
      }}
    >
      <Grid container spacing={2} sx={{ alignItems: 'center' }}>
        <SummaryItem label='Acción Realizada'>
          <CustomChip
            rounded
            size='small'
            color={(actionColors[audit.action] as any) || 'primary'}
            label={actionLabels[audit.action] || audit.actionLabel || audit.action}
            sx={{ fontWeight: 700 }}
          />
        </SummaryItem>
        <SummaryItem label='Categoría'>
          <CustomChip
            rounded
            size='small'
            color='secondary'
            label={formatEntityCategory(audit.entity)}
            sx={{ fontWeight: 700 }}
          />
        </SummaryItem>
        <SummaryItem label='ID de Registro'>
          <Typography variant='body2' sx={{ fontWeight: 700 }}>
            {audit.entityId ? `#${audit.entityId}` : 'No aplica'}
          </Typography>
        </SummaryItem>
        <SummaryItem label='Fecha y Hora'>
          <Typography variant='body2' sx={{ fontWeight: 700 }}>
            {date} {time}
          </Typography>
        </SummaryItem>
      </Grid>
    </Card>
  )
}

export default AuditSummaryCard
