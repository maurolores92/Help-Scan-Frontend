import React from 'react'
import Alert from '@mui/material/Alert'
import { CompanyQuotaSummaryType } from 'src/types/apps/planTypes'

interface DocumentQuotaBannerProps {
  quota: CompanyQuotaSummaryType | null
}

/** Aviso que solo aparece cuando la compañía agotó el cupo del plan (el detalle de uso vive en el Dashboard). */
export const DocumentQuotaBanner: React.FC<DocumentQuotaBannerProps> = ({ quota }) => {
  if (!quota || quota.isSuperAdmin) return null

  const docsMetric = quota.documents || quota.pages
  const docsFull = !docsMetric.unlimited && docsMetric.max !== null && docsMetric.current >= docsMetric.max
  const storageFull =
    !quota.storageMb.unlimited && quota.storageMb.max !== null && quota.storageMb.current >= quota.storageMb.max

  if (!docsFull && !storageFull) return null

  return (
    <Alert severity='error' sx={{ mb: 4 }}>
      Su compañía alcanzó el límite de archivos almacenados o espacio disponible en el{' '}
      <strong>Plan {quota.plan?.name || 'Actual'}</strong>. Eliminá comprobantes antiguos o solicitá una ampliación de
      plan para liberar lugar.
    </Alert>
  )
}

export default DocumentQuotaBanner
