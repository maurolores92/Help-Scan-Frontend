import { useClientConciliations } from './useClientConciliations'

export interface ConciliationTab {
  value: string
  label: string
  icon: string
  color: 'success.main' | 'warning.main'
}

const PENDING_PREFIX = 'pending:'
const CONCILIATION_PREFIX = 'conciliation:'

/**
 * Pestañas de conciliación de la ficha, junto a las de tipo de comprobante: primero "Por Aprobar"
 * (solo si hay legajos pendientes) y luego una por conciliación del módulo con sus legajos.
 */
export const useClientConciliationTabs = (
  conciliations: ReturnType<typeof useClientConciliations>,
  isConciliationView: boolean
) => {
  const pendingSummaries = conciliations.summaries.filter(summary => summary.pendingApprovalCount > 0)

  const tabs: ConciliationTab[] = [
    ...pendingSummaries.map(summary => ({
      value: `${PENDING_PREFIX}${summary.templateId}`,
      label: `${pendingSummaries.length > 1 ? `Por Aprobar · ${summary.name}` : 'Por Aprobar'} (${summary.pendingApprovalCount})`,
      icon: 'tabler:user-check',
      color: 'warning.main' as const
    })),
    ...conciliations.summaries.map(summary => ({
      value: `${CONCILIATION_PREFIX}${summary.templateId}`,
      label: `${summary.name} (${summary.completeCount})`,
      icon: 'tabler:circle-check',
      color: 'success.main' as const
    }))
  ]

  const activeValue =
    isConciliationView && conciliations.selectedTemplateId
      ? `${conciliations.pendingApproval ? PENDING_PREFIX : CONCILIATION_PREFIX}${conciliations.selectedTemplateId}`
      : null

  /** Abre la conciliación de la pestaña elegida; devuelve `false` si no es una pestaña de conciliación. */
  const selectTab = (value: string): boolean => {
    const isPending = value.startsWith(PENDING_PREFIX)
    if (!isPending && !value.startsWith(CONCILIATION_PREFIX)) return false
    const templateId = Number(value.slice((isPending ? PENDING_PREFIX : CONCILIATION_PREFIX).length))
    conciliations.selectTemplate(templateId, isPending)

    return true
  }

  return { tabs, activeValue, selectTab }
}
