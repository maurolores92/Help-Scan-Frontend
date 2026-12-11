import { useState } from 'react'
import toast from 'react-hot-toast'
import { DocumentExportFormat, exportFilteredDocuments } from 'src/store/apps/documents'
import { DocumentFilters } from './useDocumentFilters'

interface Params {
  filters: DocumentFilters
  circuitScope?: 'purchases' | 'sales'
  selectedRowIds: number[]
  isConciliationView: boolean
}

/**
 * Exportación de la Bóveda con los filtros activos (o solo la selección). Igual que el listado,
 * desde "Todos" / un tipo no se exportan los documentos que ya forman una conciliación completa.
 */
export const useDocumentExport = ({ filters, circuitScope, selectedRowIds, isConciliationView }: Params) => {
  const [exportingFormat, setExportingFormat] = useState<DocumentExportFormat | null>(null)

  const handleExport = async (format: DocumentExportFormat) => {
    try {
      setExportingFormat(format)
      await exportFilteredDocuments({
        format,
        search: filters.debouncedSearch,
        documentType: filters.documentType,
        purchaseOrderNumber: filters.purchaseOrderNumber,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        status: filters.status,
        fiscalDirection: circuitScope ? undefined : ((filters.fiscalDirection as any) || undefined),
        circuitScope,
        circuitStatus: filters.circuitStatus || undefined,
        excludeCompleteConciliations: isConciliationView ? undefined : true,
        source: filters.source,
        userId: filters.userIdFilter || undefined,
        clientId: filters.clientIdFilter,
        ids: selectedRowIds.length > 0 ? selectedRowIds : undefined
      })
      toast.success(`Exportación ${format.toUpperCase()} generada correctamente`)
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo generar la exportación')
    } finally {
      setExportingFormat(null)
    }
  }

  return { exportingFormat, handleExport }
}
