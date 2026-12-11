import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from 'src/store'
import {
  createConciliationTemplate,
  deleteConciliationTemplate,
  fetchConciliationTemplates,
  updateConciliationTemplate
} from 'src/store/apps/conciliationTemplates'
import { ConciliationTemplate, ConciliationTemplatePayload } from 'src/types/apps/conciliationTemplateTypes'

const resolveErrorMessage = (err: any, fallback: string): string =>
  err?.response?.data?.message || err?.message || fallback

/** Estado y acciones de la pantalla Configuración → Conciliaciones. */
export const useConciliationTemplates = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { templates, loading, submitting } = useSelector((state: RootState) => state.conciliationTemplates)

  const [formOpen, setFormOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<ConciliationTemplate | null>(null)
  const [templateToDelete, setTemplateToDelete] = useState<ConciliationTemplate | null>(null)

  useEffect(() => {
    dispatch(fetchConciliationTemplates())
  }, [dispatch])

  const openCreate = useCallback(() => {
    setEditingTemplate(null)
    setFormOpen(true)
  }, [])

  const openEdit = useCallback((template: ConciliationTemplate) => {
    setEditingTemplate(template)
    setFormOpen(true)
  }, [])

  const closeForm = useCallback(() => setFormOpen(false), [])

  const saveTemplate = useCallback(
    async (payload: ConciliationTemplatePayload) => {
      try {
        if (editingTemplate) {
          await dispatch(updateConciliationTemplate({ id: editingTemplate.id, data: payload })).unwrap()
          toast.success('Conciliación actualizada')
        } else {
          await dispatch(createConciliationTemplate(payload)).unwrap()
          toast.success('Conciliación creada')
        }
        setFormOpen(false)
      } catch (err) {
        toast.error(resolveErrorMessage(err, 'No se pudo guardar la conciliación'))
      }
    },
    [dispatch, editingTemplate]
  )

  const confirmDelete = useCallback(async () => {
    if (!templateToDelete) return
    try {
      await dispatch(deleteConciliationTemplate(templateToDelete.id)).unwrap()
      toast.success('Conciliación eliminada')
      setTemplateToDelete(null)
    } catch (err) {
      toast.error(resolveErrorMessage(err, 'No se pudo eliminar la conciliación'))
    }
  }, [dispatch, templateToDelete])

  return {
    templates,
    loading,
    submitting,
    formOpen,
    editingTemplate,
    templateToDelete,
    openCreate,
    openEdit,
    closeForm,
    saveTemplate,
    setTemplateToDelete,
    confirmDelete
  }
}
