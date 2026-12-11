import React from 'react'
import Button from '@mui/material/Button'
import Icon from 'src/@core/components/icon'
import { ConciliationTemplateSummary } from './hooks/useConciliationTemplateSelection'

interface Props {
  summaries: ConciliationTemplateSummary[]
  /** Conciliación abierta, o `undefined` si la vista no está mostrando legajos. */
  activeTemplateId?: number
  /** `true` si la vista abierta es "Por Aprobar". */
  activePendingApproval?: boolean
  onToggle: (templateId: number, isPendingApproval: boolean) => void
}

/**
 * Primero "Por Aprobar" (solo si hay legajos de Ventas sin validar; uno por conciliación con
 * pendientes) y luego un botón por conciliación activa con sus legajos aprobados.
 */
const ConciliationTemplateButtons = ({ summaries, activeTemplateId, activePendingApproval = false, onToggle }: Props) => {
  const pendingSummaries = summaries.filter(summary => summary.pendingApprovalCount > 0)
  const isActive = (templateId: number, isPendingApproval: boolean) =>
    templateId === activeTemplateId && activePendingApproval === isPendingApproval

  return (
    <>
      {pendingSummaries.map(summary => (
        <Button
          key={`pending-${summary.templateId}`}
          size='small'
          variant={isActive(summary.templateId, true) ? 'contained' : 'outlined'}
          color='warning'
          onClick={() => onToggle(summary.templateId, true)}
          startIcon={<Icon icon='tabler:user-check' fontSize={16} />}
        >
          {pendingSummaries.length > 1 ? `Por Aprobar · ${summary.name}` : 'Por Aprobar'} ({summary.pendingApprovalCount})
        </Button>
      ))}
      {summaries.map(summary => (
        <Button
          key={summary.templateId}
          size='small'
          variant={isActive(summary.templateId, false) ? 'contained' : 'outlined'}
          color='success'
          onClick={() => onToggle(summary.templateId, false)}
          startIcon={<Icon icon='tabler:circle-check' fontSize={16} />}
        >
          {summary.name} ({summary.completeCount})
        </Button>
      ))}
    </>
  )
}

export default ConciliationTemplateButtons
