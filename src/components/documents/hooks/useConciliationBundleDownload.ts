import { useState } from 'react'
import toast from 'react-hot-toast'
import apiConnector from 'src/services/api.service'
import { ConciliationGroupItem } from 'src/store/apps/documents'
import { DocumentBundlePreviewInfo, DocumentDownloadOption } from '../DocumentBundleDownloadDialog'

/**
 * Descarga del legajo de un circuito conciliado. Con `conciliationTemplateId` el paquete incluye
 * exactamente los comprobantes del legajo de esa conciliación (lo que muestra la fila).
 */
export const useConciliationBundleDownload = (conciliationTemplateId?: number) => {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [bundleInfo, setBundleInfo] = useState<DocumentBundlePreviewInfo | null>(null)
  const [activeDocId, setActiveDocId] = useState<number | null>(null)
  const [downloadingMode, setDownloadingMode] = useState<DocumentDownloadOption | null>(null)
  const templateParams = conciliationTemplateId ? { conciliationTemplateId } : {}

  const openForGroup = async (group: ConciliationGroupItem) => {
    try {
      const info = await apiConnector.get<DocumentBundlePreviewInfo>(
        `/documents/${group.primaryDocumentId}/download-bundle/info`,
        templateParams
      )
      setActiveDocId(group.primaryDocumentId)
      setBundleInfo(info)
      setDialogOpen(true)
    } catch {
      toast.error('No se pudo preparar la descarga del legajo')
    }
  }

  const selectMode = async (mode: DocumentDownloadOption) => {
    if (!activeDocId) return
    setDownloadingMode(mode)
    try {
      if (mode === 'single') {
        await apiConnector.downloadFile(`/documents/${activeDocId}/file`, bundleInfo?.singleFileName || 'comprobante.pdf', {
          download: '1'
        })
      } else {
        const fallback = mode === 'zip' ? bundleInfo?.zipFileName || 'legajo.zip' : bundleInfo?.mergedFileName || 'legajo.pdf'
        await apiConnector.downloadFile(`/documents/${activeDocId}/download-bundle`, fallback, { mode, ...templateParams })
      }
      setDialogOpen(false)
    } catch {
      toast.error('No se pudo completar la descarga del legajo')
    } finally {
      setDownloadingMode(null)
    }
  }

  return {
    dialogOpen,
    bundleInfo,
    downloadingMode,
    openForGroup,
    selectMode,
    closeDialog: () => setDialogOpen(false)
  }
}
