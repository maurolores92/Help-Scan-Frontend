import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from 'src/store'
import {
  DocumentFiscalDirection,
  DocumentItem,
  fetchCompleteConciliations,
  fetchDocumentFacets,
  fetchDocuments,
  fetchDocumentUploaders
} from 'src/store/apps/documents'
import { fetchMyCompanyQuota } from 'src/store/apps/plans'
import { mergeWithListVersion } from './documentModalSync'
import { useDocumentDeletion } from './useDocumentDeletion'
import { useDocumentExport } from './useDocumentExport'
import { useDocumentFilters } from './useDocumentFilters'
import { useDocumentIntakeActions } from './useDocumentIntakeActions'
import { useDocumentReviewActions } from './useDocumentReviewActions'
import { useDocumentsRealtimeSync } from './useDocumentsRealtimeSync'

/**
 * Orquesta la Bóveda: filtros, carga del listado (o de los legajos de una conciliación),
 * modales, tiempo real y acciones sobre documentos.
 * @param lockedFiscalDirection Operación fija de la vista (Compras / Ventas / Sin clasificar); no se puede limpiar.
 */
export const useDocumentsManager = (
  lockedFiscalDirection?: DocumentFiscalDirection,
  circuitScope?: 'purchases' | 'sales',
  conciliationTemplateId?: number,
  pendingApproval = false
) => {
  const dispatch = useDispatch<AppDispatch>()
  const documentsState = useSelector((state: RootState) => state.documents)
  const { myQuota } = useSelector((state: RootState) => state.plans)
  const filters = useDocumentFilters(lockedFiscalDirection)

  const [openPreviewDoc, setPreviewDoc] = useState<DocumentItem | null>(null)
  const [openValidatingDoc, setValidatingDoc] = useState<DocumentItem | null>(null)
  const [selectedRowIds, setSelectedRowIds] = useState<number[]>([])

  // Los modales muestran la versión más reciente del documento si el listado se actualizó.
  const previewDoc = mergeWithListVersion(openPreviewDoc, documentsState.data)
  const validatingDoc = mergeWithListVersion(openValidatingDoc, documentsState.data)

  useEffect(() => {
    dispatch(fetchDocumentUploaders())
  }, [dispatch])

  const { page, pageSize, debouncedSearch, documentType, circuitStatus, fiscalDirection } = filters
  const { purchaseOrderNumber, dateFrom, dateTo, status, source, userIdFilter, clientIdFilter } = filters
  const isConciliationView = circuitStatus === 'COMPLETE' || documentType === 'circuito_completo'

  const loadData = useCallback(() => {
    const queryParams = {
      page: page + 1,
      limit: pageSize,
      search: debouncedSearch,
      documentType: isConciliationView ? undefined : documentType,
      purchaseOrderNumber,
      dateFrom,
      dateTo,
      status,
      fiscalDirection: circuitScope ? undefined : ((fiscalDirection as any) || undefined),
      circuitScope,
      circuitStatus: isConciliationView ? undefined : circuitStatus || undefined,
      conciliationTemplateId: isConciliationView ? conciliationTemplateId : undefined,
      conciliationApproval: isConciliationView && pendingApproval ? ('PENDING' as const) : undefined,
      excludeCompleteConciliations: isConciliationView ? undefined : true,
      source,
      userId: userIdFilter || undefined,
      clientId: clientIdFilter
    }

    dispatch(isConciliationView ? fetchCompleteConciliations(queryParams) : fetchDocuments(queryParams))
    dispatch(fetchDocumentFacets({ circuitScope, excludeCompleteConciliations: true }))
    dispatch(fetchMyCompanyQuota())
  }, [
    dispatch,
    page,
    pageSize,
    debouncedSearch,
    documentType,
    isConciliationView,
    purchaseOrderNumber,
    dateFrom,
    dateTo,
    status,
    fiscalDirection,
    circuitScope,
    circuitStatus,
    conciliationTemplateId,
    pendingApproval,
    source,
    userIdFilter,
    clientIdFilter
  ])

  useEffect(() => {
    loadData()
  }, [loadData])

  const modalDocs = { loadData, previewDoc, validatingDoc, setPreviewDoc, setValidatingDoc }
  useDocumentsRealtimeSync(modalDocs)
  const review = useDocumentReviewActions(modalDocs)
  const intake = useDocumentIntakeActions(loadData)
  const deletion = useDocumentDeletion({ loadData, selectedRowIds, clearSelection: () => setSelectedRowIds([]) })
  const exporter = useDocumentExport({ filters, circuitScope, selectedRowIds, isConciliationView })

  const handleResetFilters = () => {
    filters.resetFilters()
    setSelectedRowIds([])
  }

  return {
    ...documentsState,
    myQuota,
    ...filters,
    previewDoc,
    setPreviewDoc,
    validatingDoc,
    setValidatingDoc,
    selectedRowIds,
    setSelectedRowIds,
    loadData,
    handleResetFilters,
    ...intake,
    ...review,
    ...deletion,
    ...exporter
  }
}
