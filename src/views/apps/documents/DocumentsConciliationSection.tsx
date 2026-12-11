import React from 'react'
import ConciliationGroupsPanel from 'src/components/documents/ConciliationGroupsPanel'
import { ConciliationGroupItem, DocumentItem } from 'src/store/apps/documents'
import { DocumentErpExportOptions } from './DocumentActionsCell'
import { useConciliationTemplateSelection } from './hooks/useConciliationTemplateSelection'

type PreviewTab = 'pdf' | 'links'

interface Props {
  selection: ReturnType<typeof useConciliationTemplateSelection>
  groups: ConciliationGroupItem[]
  total: number
  loading: boolean
  page: number
  pageSize: number
  onPageChange: (nextPage: number, nextPageSize: number) => void
  onPreview: (doc: DocumentItem, tab: PreviewTab) => void
  onValidateDoc: (doc: DocumentItem) => void
  onDeleteDoc: (doc: DocumentItem) => void
  onExportToErp: (doc: DocumentItem) => void
  erpExport: DocumentErpExportOptions
  /** Refresca el listado después de aprobar un legajo. */
  onReload: () => void
}

/** Legajos de la conciliación elegida en la Bóveda (aprobados o "Por Aprobar"). */
const DocumentsConciliationSection = ({ selection, onPreview, onReload, ...rest }: Props) => (
  <ConciliationGroupsPanel
    {...rest}
    legColumns={selection.legColumns}
    conciliationTemplateId={selection.selectedTemplateId}
    pendingApproval={selection.pendingApproval}
    rowsPerPageOptions={[10, 25, 50]}
    onPreviewDoc={doc => onPreview(doc, 'pdf')}
    onViewLinks={doc => onPreview(doc, 'links')}
    onApproved={() => {
      onReload()
      selection.refreshSummaries()
    }}
  />
)

export default DocumentsConciliationSection
