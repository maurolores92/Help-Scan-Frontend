import { useCallback, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNotificationSocket } from 'src/context/NotificationContext'
import { AppDispatch, RootState } from 'src/store'
import { DocumentItem, fetchDocumentById } from 'src/store/apps/documents'

interface Params {
  loadData: () => void
  previewDoc: DocumentItem | null
  validatingDoc: DocumentItem | null
  setPreviewDoc: (doc: DocumentItem | null) => void
  setValidatingDoc: (doc: DocumentItem | null) => void
}

const REFRESH_DEBOUNCE_MS = 150

/**
 * Refresco en vivo de la Bóveda: eventos del socket (FTP, cola OCR) y notificaciones `document.*`
 * recargan el listado y el documento abierto en un modal (agrupados para no recargar de más).
 */
export const useDocumentsRealtimeSync = ({ loadData, previewDoc, validatingDoc, setPreviewDoc, setValidatingDoc }: Params) => {
  const dispatch = useDispatch<AppDispatch>()
  const { socket } = useNotificationSocket()
  const latestNotification = useSelector((state: RootState) => state.notifications.notifications[0])
  const lastHandledNotifId = useRef<number | null>(latestNotification?.id ?? null)
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const refreshOpenDocumentModal = useCallback(
    (eventDocId?: number) => {
      const notifDocId = Number(eventDocId || 0)
      const matches = (doc: DocumentItem | null) => Boolean(doc?.id && (!notifDocId || notifDocId === doc.id))
      const targetId = matches(validatingDoc) ? validatingDoc!.id : matches(previewDoc) ? previewDoc!.id : 0
      if (targetId <= 0) return

      dispatch(fetchDocumentById(targetId))
        .unwrap()
        .then(refreshed => {
          if (!refreshed) return
          if (validatingDoc?.id === targetId) setValidatingDoc(refreshed)
          if (previewDoc?.id === targetId) setPreviewDoc(refreshed)
        })
        .catch(() => null)
    },
    [dispatch, validatingDoc, previewDoc, setPreviewDoc, setValidatingDoc]
  )

  const scheduleRefresh = useCallback(
    (eventDocId?: number) => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current)
      refreshTimerRef.current = setTimeout(() => {
        refreshTimerRef.current = null
        loadData()
        refreshOpenDocumentModal(eventDocId)
      }, REFRESH_DEBOUNCE_MS)
    },
    [loadData, refreshOpenDocumentModal]
  )

  useEffect(
    () => () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current)
    },
    []
  )

  useEffect(() => {
    if (!socket) return
    const handleDocumentEvent = (payload: { documentId?: number }) => scheduleRefresh(payload?.documentId)
    socket.on('documents:ftp-uploaded', handleDocumentEvent)
    socket.on('documents:updated', handleDocumentEvent)

    return () => {
      socket.off('documents:ftp-uploaded', handleDocumentEvent)
      socket.off('documents:updated', handleDocumentEvent)
    }
  }, [socket, scheduleRefresh])

  useEffect(() => {
    if (!latestNotification || latestNotification.id === lastHandledNotifId.current) return
    lastHandledNotifId.current = latestNotification.id
    if (latestNotification.type?.startsWith('document.')) {
      scheduleRefresh(Number(latestNotification.data?.documentId || 0))
    }
  }, [latestNotification, scheduleRefresh])
}
