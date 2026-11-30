import { useCallback, useContext, useMemo, useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { DocumentItem, exportDocumentToErp } from 'src/store/apps/documents'
import { useAuth } from 'src/hooks/useAuth'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { CompanyErpSystem, getErpSystemLabel } from 'src/types/apps/erpTypes'
import { ErpExportKindConfig, getErpExportConfig } from '../erp-export/erpExportConfig'

export type ErpExportStep = 'preview' | 'confirm'

export interface ErpExportTarget {
  doc: DocumentItem
  config: ErpExportKindConfig
}

/**
 * Flujo de precarga de un comprobante en el ERP de la empresa:
 * vista previa → confirmación → envío (modo demo).
 */
export const useErpExportFlow = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { user } = useAuth()
  const ability = useContext(AbilityContext)

  const [target, setTarget] = useState<ErpExportTarget | null>(null)
  const [step, setStep] = useState<ErpExportStep>('preview')
  const [isSending, setIsSending] = useState(false)

  const company = user?.company && typeof user.company === 'object' ? user.company : null
  const erpSystem: CompanyErpSystem | null = company?.erpSystem ?? null
  const erpLabel = getErpSystemLabel(erpSystem)
  const canExport = Boolean(erpSystem) && ability.can('export', 'documents_erp')

  const startExport = useCallback((doc: DocumentItem) => {
    const config = getErpExportConfig(doc)
    if (!config || doc.erpExportedAt) return
    setTarget({ doc, config })
    setStep('preview')
  }, [])

  const closeFlow = useCallback(() => {
    if (isSending) return
    setTarget(null)
    setStep('preview')
  }, [isSending])

  const goToConfirm = useCallback(() => setStep('confirm'), [])
  const backToPreview = useCallback(() => setStep('preview'), [])

  const confirmExport = useCallback(async () => {
    if (!target) return
    setIsSending(true)
    try {
      await dispatch(exportDocumentToErp(target.doc.id)).unwrap()
      toast.success(`Comprobante precargado en ${erpLabel}`)
      setTarget(null)
      setStep('preview')
    } catch (err: any) {
      toast.error(err?.message || `No se pudo precargar el comprobante en ${erpLabel}`)
    } finally {
      setIsSending(false)
    }
  }, [dispatch, erpLabel, target])

  return useMemo(
    () => ({
      erpSystem,
      erpLabel,
      canExport,
      target,
      step,
      isSending,
      startExport,
      closeFlow,
      goToConfirm,
      backToPreview,
      confirmExport
    }),
    [
      backToPreview,
      canExport,
      closeFlow,
      confirmExport,
      erpLabel,
      erpSystem,
      goToConfirm,
      isSending,
      startExport,
      step,
      target
    ]
  )
}
