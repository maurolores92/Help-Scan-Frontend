import React from 'react'
import ConfirmActionDialog from 'src/components/common/ConfirmActionDialog'
import ConciliatedCircuitsTable, { ConciliatedCircuitsTableProps } from './ConciliatedCircuitsTable'
import { useConciliationApproval } from './hooks/useConciliationApproval'

interface Props extends ConciliatedCircuitsTableProps {
  /** Vista "Por Aprobar": legajos de Ventas completos que todavía no validó una persona. */
  pendingApproval?: boolean
  /** Se llama después de aprobar un legajo, para refrescar el listado y los contadores. */
  onApproved?: () => void
}

/** Legajos de una conciliación (o "Por Aprobar", con la acción de aprobar cada uno). */
const ConciliationGroupsPanel = ({ pendingApproval = false, onApproved, ...tableProps }: Props) => {
  const approval = useConciliationApproval(tableProps.conciliationTemplateId, () => onApproved?.())
  const pendingCount = approval.target ? approval.target.totalCount - approval.target.validatedCount : 0

  return (
    <>
      <ConciliatedCircuitsTable
        {...tableProps}
        onApprove={pendingApproval ? approval.requestApproval : undefined}
        emptyText={pendingApproval ? 'No hay conciliaciones de ventas pendientes de aprobación.' : undefined}
      />
      <ConfirmActionDialog
        open={Boolean(approval.target)}
        title='Aprobar conciliación'
        content={`Se van a validar ${pendingCount} comprobante(s) pendiente(s) de este legajo a tu nombre y la conciliación pasará a su categoría. ¿Querés continuar?`}
        confirmText='Aprobar'
        color='success'
        icon='tabler:circle-check'
        loading={approval.approving}
        onConfirm={approval.confirmApproval}
        onCancel={approval.cancelApproval}
      />
    </>
  )
}

export default ConciliationGroupsPanel
