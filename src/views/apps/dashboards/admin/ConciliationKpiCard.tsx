import React from 'react'
import Link from 'next/link'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import { ConciliationTemplateSummary } from 'src/views/apps/documents/hooks/useConciliationTemplateSelection'
import { useConciliationKpis } from './hooks/useConciliationKpis'

const ConciliationCountRow = ({ summary }: { summary: ConciliationTemplateSummary }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
      <Icon icon='tabler:circle-check' fontSize={18} />
      <Typography variant='body2' noWrap sx={{ fontWeight: 600 }}>
        {summary.name}
      </Typography>
    </Box>
    <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
      {summary.pendingApprovalCount > 0 && (
        <CustomChip rounded size='small' skin='light' color='warning' label={`${summary.pendingApprovalCount} por aprobar`} />
      )}
      <CustomChip
        rounded
        size='small'
        skin='light'
        color='success'
        label={`${summary.completeCount} ${summary.completeCount === 1 ? 'completa' : 'completas'}`}
      />
    </Box>
  </Box>
)

/** Indicadores de conciliación del dashboard: legajos completos por cada conciliación activa. */
const ConciliationKpiCard = () => {
  const { visible, loading, summaries } = useConciliationKpis()
  if (!visible || (!loading && summaries.length === 0)) return null

  return (
    <Grid size={{ xs: 12, md: 6 }}>
      <Card sx={{ height: '100%' }}>
        <CardHeader
          title='Conciliaciones'
          subheader='Legajos completos y por aprobar por tipo de conciliación'
          action={
            <Button component={Link} href='/documents' size='small' endIcon={<Icon icon='tabler:arrow-right' />}>
              Ver documentos
            </Button>
          }
        />
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {loading
            ? [1, 2].map(idx => <Skeleton key={idx} variant='rounded' height={28} />)
            : summaries.map(summary => <ConciliationCountRow key={summary.templateId} summary={summary} />)}
        </CardContent>
      </Card>
    </Grid>
  )
}

export default ConciliationKpiCard
