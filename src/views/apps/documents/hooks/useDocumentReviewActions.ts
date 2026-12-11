import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import {
  DocumentItem,
  fetchDocumentById,
  rejectDocument,
  reprocessDocument,
  validateDocument,
  ValidateDocumentPayload
} from 'src/store/apps/documents'

interface Params {
  loadData: () => void
  previewDoc: DocumentItem | null
  validatingDoc: DocumentItem | null
  setPreviewDoc: (doc: DocumentItem | null) => void
  setValidatingDoc: (doc: DocumentItem | null) => void
}

const REPROCESS_REFRESH_DELAY_MS = 1500

/** Revisión humana de un documento: validar, rechazar o reprocesar con OCR. */
export const useDocumentReviewActions = ({ loadData, previewDoc, validatingDoc, setPreviewDoc, setValidatingDoc }: Params) => {
  const dispatch = useDispatch<AppDispatch>()

  const handleValidate = async (payload: ValidateDocumentPayload) => {
    try {
      await dispatch(validateDocument(payload)).unwrap()
      toast.success('Documento validado y confirmado exitosamente')
      setValidatingDoc(null)
      loadData()
    } catch (err: any) {
      toast.error(err?.message || 'Error al validar el documento')
    }
  }

  const handleReject = async (id: number, reason: string) => {
    try {
      await dispatch(rejectDocument({ id, reason })).unwrap()
      toast.success('Documento marcado como rechazado')
      setValidatingDoc(null)
      loadData()
    } catch (err: any) {
      toast.error(err?.message || 'Error al rechazar el documento')
    }
  }

  const handleReprocess = async (doc: DocumentItem) => {
    try {
      await dispatch(reprocessDocument(doc.id)).unwrap()
      toast.success(`Reprocesando '${doc.originalName}' con motor OCR...`)
      loadData()
      setTimeout(async () => {
        try {
          const refreshed = await dispatch(fetchDocumentById(doc.id)).unwrap()
          if (!refreshed) return
          if (validatingDoc?.id === doc.id) setValidatingDoc(refreshed)
          if (previewDoc?.id === doc.id) setPreviewDoc(refreshed)
        } catch {}
      }, REPROCESS_REFRESH_DELAY_MS)
    } catch (err: any) {
      toast.error(err?.message || 'Error al reprocesar el documento')
    }
  }

  return { handleValidate, handleReject, handleReprocess }
}
