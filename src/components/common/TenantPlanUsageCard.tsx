import React, { useContext, useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import Skeleton from '@mui/material/Skeleton'
import Icon from 'src/@core/components/icon'
import apiConnector from 'src/services/api.service'
import { useAuth } from 'src/hooks/useAuth'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { CompanyQuotaSummaryType } from 'src/types/apps/planTypes'
import QuotaProgressBar, { formatStorageMb } from './QuotaProgressBar'
import QuotaMetricBox from './QuotaMetricBox'

interface TenantPlanUsageCardProps {
  companyId?: number
  initialSummary?: CompanyQuotaSummaryType | null
  title?: string
  subheader?: string
}

export const TenantPlanUsageCard: React.FC<TenantPlanUsageCardProps> = ({
  companyId,
  initialSummary = null,
  title = 'Plan y Consumo de Recursos',
  subheader = 'Monitoreo en tiempo real según los accesos habilitados en la compañía'
}) => {
  const { user } = useAuth()
  const ability = useContext(AbilityContext)
  // Consumo pedido a la API (solo si no se recibió por props), asociado a la compañía consultada.
  const requestKey = String(companyId ?? '')
  const [fetched, setFetched] = useState<{ key: string; summary: CompanyQuotaSummaryType | null } | null>(null)

  useEffect(() => {
    if (initialSummary) return

    let mounted = true
    const params = companyId ? { companyId } : {}
    apiConnector
      .get<CompanyQuotaSummaryType>('/plans/my-quota', params)
      .then(res => {
        if (mounted) setFetched({ key: requestKey, summary: res })
      })
      .catch(() => {
        if (mounted) setFetched({ key: requestKey, summary: null })
      })

    return () => {
      mounted = false
    }
  }, [companyId, initialSummary, requestKey])

  const current = fetched?.key === requestKey ? fetched : null
  const summary = initialSummary ?? current?.summary ?? null
  const loading = !initialSummary && !current

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Skeleton variant='text' width='45%' height={32} />
          <Skeleton variant='rectangular' height={90} sx={{ mt: 2, borderRadius: 1 }} />
        </CardContent>
      </Card>
    )
  }

  if (!summary) return null

  // Mostrar métricas del plan según los permisos asignados al usuario (o todas para Super Admin / Company Admin)
  const isFullAdmin =
    Boolean(companyId) ||
    user?.role === 'superadmin' ||
    user?.role === 'company_admin' ||
    user?.role === 'admin'

  const canSeeUsersQuota = isFullAdmin || Boolean(ability?.can('read', 'users'))
  const canSeeDocumentsQuota = isFullAdmin || Boolean(ability?.can('read', 'documents'))
  // El plan se mide en hojas cargadas por mes (planes viejos sin la métrica: se usa la de archivos).
  const pages = summary.pages ?? summary.documents
  const pagesPeriod = summary.processingBilling?.period || summary.aiQueries.period

  const badgeColor = (summary.plan?.badgeColor || 'primary') as
    | 'primary'
    | 'secondary'
    | 'success'
    | 'info'
    | 'warning'
    | 'error'

  const hasVisibleMetrics = canSeeUsersQuota || canSeeDocumentsQuota

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        title={title}
        subheader={subheader}
        action={
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
            {summary.plan ? (
              <Chip
                icon={<Icon icon='tabler:award' fontSize={16} />}
                label={`Plan ${summary.plan.name}`}
                color={badgeColor}
                size='small'
                sx={{ fontWeight: 600 }}
              />
            ) : (
              <Chip label='Sin Plan Asignado' size='small' variant='outlined' />
            )}
            {summary.useCustomLimits && (
              <Chip
                label='Límites Personalizados'
                color='warning'
                variant='outlined'
                size='small'
              />
            )}
          </Box>
        }
      />
      {hasVisibleMetrics && (
        <CardContent>
          <Grid container spacing={4}>
            {canSeeDocumentsQuota && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <QuotaMetricBox
                  icon='tabler:file-stack'
                  title='Hojas del mes'
                  aside={
                    pagesPeriod && (
                      <Typography variant='caption' sx={{ color: 'text.disabled' }}>
                        Ciclo {pagesPeriod}
                      </Typography>
                    )
                  }
                >
                  <QuotaProgressBar
                    label='Hojas cargadas este mes (no se descuentan al borrar)'
                    current={pages.current}
                    max={pages.max}
                  />
                  <Typography variant='caption' sx={{ display: 'block', mt: 1, color: 'text.secondary' }}>
                    Al llegar al tope no se aceptan más archivos hasta el próximo mes. Histórico:{' '}
                    {(summary.totalPagesUploaded ?? 0).toLocaleString('es-AR')} hojas
                  </Typography>
                </QuotaMetricBox>
              </Grid>
            )}

            {canSeeDocumentsQuota && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <QuotaMetricBox
                  icon='tabler:database'
                  title='Almacenamiento en Disco'
                  aside={
                    summary.activeDocumentsCount !== undefined && (
                      <Chip
                        size='small'
                        variant='outlined'
                        color='secondary'
                        label={`${summary.activeDocumentsCount} archivos`}
                        sx={{ fontSize: '0.72rem' }}
                      />
                    )
                  }
                >
                  <QuotaProgressBar
                    label='Espacio ocupado (base binaria)'
                    current={summary.storageMb.current}
                    max={summary.storageMb.max}
                    formatValue={formatStorageMb}
                  />
                </QuotaMetricBox>
              </Grid>
            )}

            {canSeeUsersQuota && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <QuotaMetricBox icon='tabler:users' title='Usuarios Activos'>
                  <QuotaProgressBar label='Usuarios habilitados' current={summary.users.current} max={summary.users.max} />
                </QuotaMetricBox>
              </Grid>
            )}
          </Grid>
        </CardContent>
      )}
    </Card>
  )
}

export default TenantPlanUsageCard
