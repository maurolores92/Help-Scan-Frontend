import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { deleteDocument, deleteMultipleDocuments, DocumentItem } from 'src/store/apps/documents'

interface Params {
  loadData: () => void
  selectedRowIds: number[]
  clearSelection: () => void
}

/** Eliminación de documentos de la Bóveda: individual (con confirmación) y masiva sobre la selección. */
export const useDocumentDeletion = ({ loadData, selectedRowIds, clearSelection }: Params) => {
  const dispatch = useDispatch<AppDispatch>()
  const [docToDelete, setDocToDelete] = useState<DocumentItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isBulkDeleting, setIsBulkDeleting] = useState(false)
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false)

  const finishBulkDelete = (count: number) => {
    toast.success(count === 1 ? '1 documento eliminado correctamente' : `${count} documentos eliminados correctamente`)
    clearSelection()
    setIsBulkDeleteOpen(false)
    loadData()
  }

  const handleDeleteConfirm = async () => {
    if (!docToDelete) return
    try {
      setIsDeleting(true)
      await dispatch(deleteDocument(docToDelete.id)).unwrap()
      toast.success('Documento eliminado correctamente')
      setDocToDelete(null)
      loadData()
    } catch (err: any) {
      toast.error(err?.message || 'Error al eliminar el documento')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleBulkDeleteConfirm = async () => {
    if (selectedRowIds.length === 0) return
    try {
      setIsBulkDeleting(true)
      const res: any = await dispatch(deleteMultipleDocuments(selectedRowIds)).unwrap()
      finishBulkDelete(res?.count ?? selectedRowIds.length)
    } catch (err: any) {
      // Si el borrado masivo no está disponible, se elimina uno por uno.
      try {
        await Promise.all(selectedRowIds.map(id => dispatch(deleteDocument(id)).unwrap()))
        finishBulkDelete(selectedRowIds.length)
      } catch (fallbackErr: any) {
        toast.error(err?.message || fallbackErr?.message || 'Error al eliminar los documentos seleccionados')
      }
    } finally {
      setIsBulkDeleting(false)
    }
  }

  return {
    docToDelete,
    setDocToDelete,
    isDeleting,
    isBulkDeleting,
    isBulkDeleteOpen,
    setIsBulkDeleteOpen,
    handleDeleteConfirm,
    handleBulkDeleteConfirm
  }
}
