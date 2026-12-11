import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { syncFtpDocuments, uploadMultipleDocuments } from 'src/store/apps/documents'

/** Ingreso de documentos a la Bóveda: carga manual de PDFs y sincronización de la bandeja SFTP. */
export const useDocumentIntakeActions = (loadData: () => void) => {
  const dispatch = useDispatch<AppDispatch>()
  const [showUpload, setShowUpload] = useState(false)

  const handleUpload = async (files: File[] | File) => {
    const fileList = Array.isArray(files) ? files : [files]
    if (fileList.length === 0) return

    try {
      const formData = new FormData()
      fileList.forEach(file => formData.append('files', file))
      const res: any = await dispatch(uploadMultipleDocuments(formData)).unwrap()

      if (res?.failedCount > 0 && res?.successCount > 0) {
        toast.success(`Se subieron ${res.successCount} de ${res.total} documento(s) correctamente`)
        const errorDetails = res.errors?.map((e: any) => `${e.fileName}: ${e.reason}`).join(' | ')
        toast.error(`${res.failedCount} archivo(s) omitido(s): ${errorDetails}`, { duration: 6000 })
      } else if (res?.failedCount > 0 && res?.successCount === 0) {
        toast.error(`No se pudo subir ningún archivo: ${res.errors?.[0]?.reason || 'Error al procesar los archivos'}`)
      } else {
        const count = res?.successCount ?? fileList.length
        toast.success(
          count === 1
            ? 'PDF subido e ingresado a la cola de extracción OCR'
            : `Se subieron ${count} documentos PDF e ingresaron a la cola de extracción OCR`
        )
      }

      setShowUpload(false)
      loadData()
    } catch (err: any) {
      toast.error(err?.message || 'Error al subir los archivos PDF')
    }
  }

  const handleSyncFtp = async () => {
    try {
      const res: any = await dispatch(syncFtpDocuments(undefined)).unwrap()
      if (res?.quotaReached) {
        toast.error(
          `Bandeja sincronizó ${res?.syncedCount || 0} archivo(s), pero ${res?.skippedByQuotaCount || 0} pasaron a cuarentena por límite de plan.`
        )
      } else {
        const count = res?.syncedCount ?? res?.imported ?? 0
        toast.success(`Bandeja sincronizada: ${count} nuevo(s) PDF(s) en procesamiento IA`)
      }
      loadData()
    } catch (err: any) {
      toast.error(err?.message || 'Error al sincronizar bandeja SFTP / local')
    }
  }

  return { showUpload, setShowUpload, handleUpload, handleSyncFtp }
}
