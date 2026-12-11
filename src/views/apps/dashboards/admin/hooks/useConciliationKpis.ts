import { useContext, useEffect, useState } from 'react'
import apiConnector from 'src/services/api.service'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { ConciliationTemplateSummary } from 'src/views/apps/documents/hooks/useConciliationTemplateSelection'

interface ConciliationKpisState {
  summaries: ConciliationTemplateSummary[]
  loaded: boolean
}

/** Legajos completos de cada conciliación activa (solo si el usuario puede ver documentos). */
export const useConciliationKpis = () => {
  const ability = useContext(AbilityContext)
  const canViewDocuments = ability.can('read', 'documents')
  const [state, setState] = useState<ConciliationKpisState>({ summaries: [], loaded: false })

  useEffect(() => {
    if (!canViewDocuments) return
    let active = true
    apiConnector
      .get<ConciliationTemplateSummary[]>('/documents/conciliations/summary')
      .then(data => {
        if (active) setState({ summaries: Array.isArray(data) ? data : [], loaded: true })
      })
      .catch(() => {
        if (active) setState({ summaries: [], loaded: true })
      })

    return () => {
      active = false
    }
  }, [canViewDocuments])

  return {
    visible: canViewDocuments,
    loading: canViewDocuments && !state.loaded,
    summaries: state.summaries
  }
}
