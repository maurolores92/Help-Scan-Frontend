import { useState } from 'react'
import toast from 'react-hot-toast'
import apiConnector from 'src/services/api.service'
import { ConciliationGroupItem } from 'src/store/apps/documents'

/**
 * Aprobación de un legajo "Por Aprobar": pide confirmación, valida todos sus comprobantes
 * pendientes en el servidor y avisa para refrescar el listado y los contadores.
 */
export const useConciliationApproval = (conciliationTemplateId: number | undefined, onApproved: () => void) => {
  const [target, setTarget] = useState<ConciliationGroupItem | null>(null)
  const [approving, setApproving] = useState(false)

  const confirmApproval = async () => {
    if (!target || !conciliationTemplateId) return
    setApproving(true)
    try {
      await apiConnector.post('/documents/conciliations/approve', {
        conciliationTemplateId,
        circuitKey: target.circuitKey
      })
      toast.success('Conciliación aprobada. Ya la ves en su conciliación.')
      setTarget(null)
      onApproved()
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo aprobar la conciliación')
    } finally {
      setApproving(false)
    }
  }

  return {
    target,
    approving,
    requestApproval: setTarget,
    cancelApproval: () => setTarget(null),
    confirmApproval
  }
}
