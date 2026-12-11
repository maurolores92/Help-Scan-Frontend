import React, { useState, useEffect, useCallback, useContext, useMemo } from 'react'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import { DataGrid } from '@mui/x-data-grid'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import useApi from 'src/hooks/useApi'
import { useAuth } from 'src/hooks/useAuth'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import AuditDetailModal from './components/AuditDetailModal'
import AuditFiltersBar from './components/AuditFiltersBar'
import { buildAuditColumns } from './components/AuditListColumns'
import { useAuditActors } from './hooks/useAuditActors'
import { AuditFilters, EMPTY_AUDIT_FILTERS } from './utils/auditFilterOptions'

/** Convierte los filtros de la UI en los parámetros que espera `GET /audit`. */
const buildAuditQueryParams = (filters: AuditFilters) => {
  const params: Record<string, string> = {}
  if (filters.search) params.search = filters.search
  if (filters.action) params.action = filters.action
  if (filters.entity) params.entity = filters.entity
  if (filters.actorType) params.actorType = filters.actorType
  if (filters.userId) params.userId = filters.userId
  if (filters.dateFrom) params.dateFrom = filters.dateFrom
  if (filters.dateTo) params.dateTo = filters.dateTo

  return params
}

const AuditListView = ({ companyId }: { companyId?: number }) => {
  const { user } = useAuth()
  const ability = useContext(AbilityContext)
  const isSuperAdmin =
    user?.role === 'superadmin' || String(user?.username || '').toLowerCase() === 'superadmin'
  const canViewUsers = Boolean(!isSuperAdmin && ability?.can('read', 'users'))

  const [data, setData] = useState<any[]>([])
  const [total, setTotal] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(true)

  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [filters, setFilters] = useState<AuditFilters>(EMPTY_AUDIT_FILTERS)

  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false)
  const [selectedAudit, setSelectedAudit] = useState<any | null>(null)

  const api = useApi('audit')
  const actors = useAuditActors()

  const updateFilters = useCallback((patch: Partial<AuditFilters>) => {
    setFilters(prev => ({ ...prev, ...patch }))
    setPaginationModel(prev => ({ ...prev, page: 0 }))
  }, [])

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_AUDIT_FILTERS)
    setPaginationModel(prev => ({ ...prev, page: 0 }))
  }, [])

  const fetchAudits = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, string | number> = {
        ...buildAuditQueryParams(filters),
        limit: paginationModel.pageSize,
        offset: paginationModel.page * paginationModel.pageSize
      }
      if (isSuperAdmin && companyId) params.companyId = companyId

      const response: any = await api.getAll(params)
      if (response && response.data) {
        setData(response.data)
        setTotal(response.total || response.data.length)
      } else if (Array.isArray(response)) {
        setData(response)
        setTotal(response.length)
      }
    } catch (error) {
      console.error('Error fetching audits:', error)
    } finally {
      setLoading(false)
    }
  }, [api, paginationModel, filters, companyId, isSuperAdmin])

  useEffect(() => {
    fetchAudits()
  }, [fetchAudits])

  const columns = useMemo(
    () =>
      buildAuditColumns(row => {
        setSelectedAudit(row)
        setDetailModalOpen(true)
      }, canViewUsers),
    [canViewUsers]
  )

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <Card>
          <CardHeader
            title={isSuperAdmin ? 'Auditoría de Plataforma' : 'Auditoría de la Compañía'}
            subheader={
              isSuperAdmin
                ? 'Registro trazable de empresas, planes, permisos y eventos globales'
                : 'Quién validó, eliminó, creó o asoció cada registro, y qué hizo Helpscan AI de forma automática'
            }
          />
          <CardContent>
            <AuditFiltersBar
              filters={filters}
              isSuperAdmin={isSuperAdmin}
              actors={actors}
              onChange={updateFilters}
              onClear={clearFilters}
            />
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12 }}>
        <Card>
          <DataGrid
            pagination
            rows={data}
            rowCount={total}
            columns={columns}
            loading={loading}
            checkboxSelection={false}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            paginationMode='server'
          />
        </Card>
      </Grid>

      <AuditDetailModal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        audit={selectedAudit}
      />
    </Grid>
  )
}

export default AuditListView
