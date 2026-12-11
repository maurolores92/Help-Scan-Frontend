import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import apiConnector from 'src/services/api.service'
import { AppDispatch, RootState } from 'src/store'
import { fetchConciliationTemplates } from 'src/store/apps/conciliationTemplates'
import { ConciliationLegColumn } from 'src/components/documents/conciliationLegColumns'

export interface ConciliationTemplateSummary {
  templateId: number
  name: string
  isDefault: boolean
  /** Legajos completos y aprobados. */
  completeCount: number
  /** Legajos de Ventas completos que todavía no validó una persona ("Por Aprobar"). */
  pendingApprovalCount: number
}

const DEFAULT_SUMMARY_PATH = '/documents/conciliations/summary'

/**
 * Conciliaciones activas de la empresa con su cantidad de legajos, y la elegida para la vista
 * de legajos (por defecto, la precargada), ya sea aprobados o "Por Aprobar". `circuitScope` limita
 * a las conciliaciones de Compras o de Ventas; `summaryPath` permite contar solo los legajos de un
 * cliente/proveedor (`/clients/:id/conciliations/summary`).
 */
export const useConciliationTemplateSelection = (
  circuitScope?: 'purchases' | 'sales',
  summaryPath: string = DEFAULT_SUMMARY_PATH
) => {
  const dispatch = useDispatch<AppDispatch>()
  const allTemplates = useSelector((state: RootState) => state.conciliationTemplates.templates)
  const [summaries, setSummaries] = useState<ConciliationTemplateSummary[]>([])
  const [selectedId, setSelectedId] = useState<number | undefined>(undefined)
  const [pendingApproval, setPendingApproval] = useState(false)
  const [refreshToken, setRefreshToken] = useState(0)

  useEffect(() => {
    dispatch(fetchConciliationTemplates())
  }, [dispatch])

  useEffect(() => {
    let active = true
    apiConnector
      .get<ConciliationTemplateSummary[]>(summaryPath, circuitScope ? { circuitScope } : {})
      .then(data => {
        if (active) setSummaries(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (active) setSummaries([])
      })

    return () => {
      active = false
    }
  }, [circuitScope, summaryPath, allTemplates, refreshToken])

  // En Compras / Ventas (Bóveda o ficha) solo se ofrecen las conciliaciones de ese módulo.
  const templates = useMemo(
    () =>
      allTemplates.filter(
        template => template.isActive && (!circuitScope || (template.circuitScope ?? 'purchases') === circuitScope)
      ),
    [allTemplates, circuitScope]
  )
  const selectedTemplate =
    templates.find(template => template.id === selectedId) ?? templates.find(template => template.isDefault) ?? templates[0]

  const legColumns: ConciliationLegColumn[] | undefined = selectedTemplate?.requirements.map((req, index) => ({
    key: req.key ?? `r${index + 1}`,
    label: req.label
  }))

  // Si ya no quedan legajos por aprobar (ej. se aprobó el último), se muestra la conciliación.
  const selectedSummary = summaries.find(summary => summary.templateId === selectedTemplate?.id)
  const hasPendingApproval = pendingApproval && (selectedSummary?.pendingApprovalCount ?? 0) > 0

  return {
    summaries,
    selectedTemplateId: selectedTemplate?.id,
    pendingApproval: hasPendingApproval,
    selectTemplate: (templateId: number, isPendingApproval = false) => {
      setSelectedId(templateId)
      setPendingApproval(isPendingApproval)
    },
    refreshSummaries: () => setRefreshToken(token => token + 1),
    legColumns
  }
}
