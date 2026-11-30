import React from 'react'
import ConfirmActionDialog from 'src/components/common/ConfirmActionDialog'
import { ErpExportStep, ErpExportTarget } from 'src/views/apps/documents/hooks/useErpExportFlow'
import ErpPreloadModal from './ErpPreloadModal'

interface ErpExportFlowProps {
  target: ErpExportTarget | null
  step: ErpExportStep
  erpLabel: string
  isSending: boolean
  onClose: () => void
  onContinue: () => void
  onBack: () => void
  onConfirm: () => void
}

const describeVoucher = (target: ErpExportTarget) => {
  const { doc } = target
  const number = [
    doc.documentLetter,
    doc.pointOfSale && doc.documentNumber ? `${doc.pointOfSale}-${doc.documentNumber}` : doc.documentNumber
  ]
    .filter(Boolean)
    .join(' ')
  const issuer = doc.issuerName ? ` de ${doc.issuerName}` : ''

  return `${target.config.noun}${number ? ` ${number}` : ''}${issuer}`
}

/** Orquesta la vista previa de precarga y la confirmación final del envío al ERP. */
export const ErpExportFlow = ({
  target,
  step,
  erpLabel,
  isSending,
  onClose,
  onContinue,
  onBack,
  onConfirm
}: ErpExportFlowProps) => {
  if (!target) return null

  return (
    <>
      <ErpPreloadModal
        open={step === 'preview'}
        doc={target.doc}
        config={target.config}
        erpLabel={erpLabel}
        onClose={onClose}
        onContinue={onContinue}
      />
      <ConfirmActionDialog
        open={step === 'confirm'}
        title={`¿Enviar a ${erpLabel}?`}
        content={`¿Seguro que querés enviar el comprobante precargado a ${erpLabel}? (${describeVoucher(
          target
        )}). Quedará pendiente de aprobación en el ERP.`}
        confirmText={`Sí, enviar a ${erpLabel}`}
        cancelText='Volver'
        color='primary'
        icon='tabler:send'
        loading={isSending}
        onConfirm={onConfirm}
        onCancel={onBack}
      />
    </>
  )
}

export default ErpExportFlow
