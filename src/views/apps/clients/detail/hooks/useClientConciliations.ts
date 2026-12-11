import { useEffect, useState } from 'react'
import apiConnector from 'src/services/api.service'
import { ConciliationGroupItem } from 'src/store/apps/documents'
import { useConciliationTemplateSelection } from 'src/views/apps/documents/hooks/useConciliationTemplateSelection'

interface Params {
  clientId: number
  /** Ventas en la ficha de cliente, Compras en la de proveedor. */
  circuitScope: 'purchases' | 'sales'
  /** `true` mientras la ficha muestra los legajos (en lugar del listado de comprobantes). */
  isOpen: boolean
  search: string
  page: number
  pageSize: number
}

interface LoadedGroups {
  requestKey: string
  groups: ConciliationGroupItem[]
  total: number
}

/**
 * Conciliaciones del cliente/proveedor: cantidad de legajos por plantilla (botones) y los
 * legajos de la plantilla elegida (aprobados o "Por Aprobar"), paginados.
 */
export const useClientConciliations = ({ clientId, circuitScope, isOpen, search, page, pageSize }: Params) => {
  const selection = useConciliationTemplateSelection(circuitScope, `/clients/${clientId}/conciliations/summary`)
  const { selectedTemplateId, pendingApproval } = selection
  const [reloadToken, setReloadToken] = useState(0)
  const [loaded, setLoaded] = useState<LoadedGroups>({ requestKey: '', groups: [], total: 0 })

  const shouldFetch = isOpen && Boolean(selectedTemplateId)
  const requestKey = [clientId, selectedTemplateId, pendingApproval, search, page, pageSize, reloadToken].join('|')

  useEffect(() => {
    if (!shouldFetch) return
    let active = true
    apiConnector
      .get<{ data: ConciliationGroupItem[]; meta: { totalItems: number } }>(`/clients/${clientId}/conciliations`, {
        conciliationTemplateId: selectedTemplateId,
        conciliationApproval: pendingApproval ? 'PENDING' : undefined,
        search: search || undefined,
        page: page + 1,
        limit: pageSize
      })
      .then(res => {
        if (active) setLoaded({ requestKey, groups: res?.data || [], total: res?.meta?.totalItems || 0 })
      })
      .catch(() => {
        if (active) setLoaded({ requestKey, groups: [], total: 0 })
      })

    return () => {
      active = false
    }
  }, [shouldFetch, requestKey, clientId, selectedTemplateId, pendingApproval, search, page, pageSize])

  return {
    summaries: selection.summaries,
    selectedTemplateId,
    pendingApproval,
    selectTemplate: selection.selectTemplate,
    legColumns: selection.legColumns,
    groups: loaded.groups,
    total: loaded.total,
    loading: shouldFetch && loaded.requestKey !== requestKey,
    reload: () => {
      setReloadToken(token => token + 1)
      selection.refreshSummaries()
    }
  }
}
