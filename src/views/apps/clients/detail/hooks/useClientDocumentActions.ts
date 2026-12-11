import { useState } from 'react'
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

type PreviewTab = 'pdf' | 'extracted' | 'links' | 'ocr'

/**
 * Acciones sobre un comprobante desde la ficha de cliente/proveedor: abrir el visor (PDF o
 * asociaciones), validar, rechazar y reprocesar. `onChanged` refresca la ficha tras cada cambio.
 */
export const useClientDocumentActions = (onChanged: () => void) => {
  const dispatch = useDispatch<AppDispatch>()
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null)
  const [previewInitialTab, setPreviewInitialTab] = useState<PreviewTab>('pdf')
  const [validatingDoc, setValidatingDoc] = useState<DocumentItem | null>(null)

  const openFullDocument = async (row: { id: number }, mode: 'preview' | 'links' | 'validate') => {
    try {
      const fullDoc = await dispatch(fetchDocumentById(row.id)).unwrap()
      if (mode === 'preview') {
        setPreviewInitialTab('pdf')
        setPreviewDoc(fullDoc)
      } else if (mode === 'links') {
        setPreviewInitialTab('links')
        setPreviewDoc(fullDoc)
      } else {
        setValidatingDoc(fullDoc)
      }
    } catch {
      toast.error('No se pudo cargar el detalle completo del comprobante')
    }
  }

  const handleValidate = async (payload: ValidateDocumentPayload) => {
    try {
      await dispatch(validateDocument(payload)).unwrap()
      toast.success('Documento validado correctamente')
      setValidatingDoc(null)
      onChanged()
    } catch (err: any) {
      toast.error(err?.message || 'Error al validar el documento')
    }
  }

  const handleReject = async (id: number, reason: string) => {
    try {
      await dispatch(rejectDocument({ id, reason })).unwrap()
      toast.success('Documento rechazado')
      setValidatingDoc(null)
      onChanged()
    } catch (err: any) {
      toast.error(err?.message || 'Error al rechazar el documento')
    }
  }

  const handleReprocess = async (doc: DocumentItem) => {
    try {
      await dispatch(reprocessDocument(doc.id)).unwrap()
      toast.success(`Reprocesamiento iniciado para '${doc.originalName}'`)
      const refreshed = await dispatch(fetchDocumentById(doc.id))
        .unwrap()
        .catch(() => null)
      if (refreshed) setValidatingDoc(refreshed)
      onChanged()
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo reprocesar el documento')
    }
  }

  return {
    previewDoc,
    previewInitialTab,
    validatingDoc,
    setPreviewDoc,
    setValidatingDoc,
    openFullDocument,
    handleValidate,
    handleReject,
    handleReprocess
  }
}
