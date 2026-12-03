import React, { useState } from 'react'
import {
  Box,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography
} from '@mui/material'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'
import apiConnector from 'src/services/api.service'
import { ConciliationGroupItem, DocumentItem } from 'src/store/apps/documents'
import { DocumentErpExportOptions } from 'src/views/apps/documents/DocumentActionsCell'
import ConciliatedCircuitRow from './ConciliatedCircuitRow'
import DocumentBundleDownloadDialog, {
  DocumentBundlePreviewInfo,
  DocumentDownloadOption
} from './DocumentBundleDownloadDialog'

export interface ConciliatedCircuitsTableProps {
  groups: ConciliationGroupItem[]
  total: number
  loading: boolean
  page: number
  pageSize: number
  rowsPerPageOptions?: number[]
  onPageChange: (nextPage: number, nextPageSize: number) => void
  onPreviewDoc: (doc: DocumentItem) => void
  onViewLinks?: (doc: DocumentItem) => void
  onValidateDoc?: (doc: DocumentItem) => void
  onDeleteDoc?: (doc: DocumentItem) => void
  onExportToErp?: (doc: DocumentItem) => void
  erpExport?: DocumentErpExportOptions
}

const COLUMNS: Array<{ key: string; label: string; align?: 'left' | 'center' | 'right' }> = [
  { key: 'expand', label: '' },
  { key: 'date', label: 'Fecha conciliación' },
  { key: 'issuer', label: 'Emisor' },
  { key: 'recipient', label: 'Receptor' },
  { key: 'order', label: 'Nº de Orden' },
  { key: 'delivery', label: 'Nº de Remito' },
  { key: 'invoice', label: 'Nº de Factura' },
  { key: 'pdf', label: 'PDF', align: 'center' },
  { key: 'source', label: 'Origen' },
  { key: 'validated', label: 'Validado', align: 'center' },
  { key: 'actions', label: 'Acciones', align: 'center' }
]

export const ConciliatedCircuitsTable: React.FC<ConciliatedCircuitsTableProps> = ({
  groups,
  total,
  loading,
  page,
  pageSize,
  rowsPerPageOptions = [10, 25, 50],
  onPageChange,
  onPreviewDoc,
  onViewLinks,
  onValidateDoc,
  onDeleteDoc,
  onExportToErp,
  erpExport
}) => {
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({})
  const [bundleDialogOpen, setBundleDialogOpen] = useState(false)
  const [bundleInfo, setBundleInfo] = useState<DocumentBundlePreviewInfo | null>(null)
  const [activeBundleDocId, setActiveBundleDocId] = useState<number | null>(null)
  const [downloadingMode, setDownloadingMode] = useState<DocumentDownloadOption | null>(null)

  const toggleRow = (circuitKey: string) => {
    setExpandedKeys(prev => ({ ...prev, [circuitKey]: !prev[circuitKey] }))
  }

  const handleOpenBundleDownload = async (group: ConciliationGroupItem) => {
    try {
      const info = await apiConnector.get<DocumentBundlePreviewInfo>(
        `/documents/${group.primaryDocumentId}/download-bundle/info`
      )
      setActiveBundleDocId(group.primaryDocumentId)
      setBundleInfo(info)
      setBundleDialogOpen(true)
    } catch {
      toast.error('No se pudo preparar la descarga del legajo')
    }
  }

  const handleSelectBundleMode = async (mode: DocumentDownloadOption) => {
    if (!activeBundleDocId) return
    setDownloadingMode(mode)
    try {
      if (mode === 'single') {
        await apiConnector.downloadFile(
          `/documents/${activeBundleDocId}/file`,
          bundleInfo?.singleFileName || 'comprobante.pdf',
          { download: '1' }
        )
      } else {
        const fallback = mode === 'zip' ? bundleInfo?.zipFileName || 'legajo.zip' : bundleInfo?.mergedFileName || 'legajo.pdf'
        await apiConnector.downloadFile(`/documents/${activeBundleDocId}/download-bundle`, fallback, { mode })
      }
      setBundleDialogOpen(false)
    } catch {
      toast.error('No se pudo completar la descarga del legajo')
    } finally {
      setDownloadingMode(null)
    }
  }

  return (
    <Box>
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table size='medium' sx={{ minWidth: 1120 }}>
          <TableHead>
            <TableRow>
              {COLUMNS.map(col => (
                <TableCell
                  key={col.key}
                  align={col.align || 'left'}
                  sx={{ fontWeight: 700, whiteSpace: 'nowrap', fontSize: '0.78rem' }}
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} align='center' sx={{ py: 8 }}>
                  <CircularProgress size={28} />
                  <Typography variant='body2' color='text.secondary' sx={{ mt: 1.5 }}>
                    Cargando conciliaciones completas...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : groups.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} align='center' sx={{ py: 8 }}>
                  <Icon icon='tabler:file-check' fontSize={36} />
                  <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                    No se encontraron legajos en Conciliación Completa con los filtros actuales.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              groups.map(group => (
                <ConciliatedCircuitRow
                  key={group.circuitKey}
                  group={group}
                  expanded={Boolean(expandedKeys[group.circuitKey])}
                  onToggleExpand={() => toggleRow(group.circuitKey)}
                  onDownloadBundle={handleOpenBundleDownload}
                  onPreviewDoc={onPreviewDoc}
                  onViewLinks={onViewLinks}
                  onValidateDoc={onValidateDoc}
                  onDeleteDoc={onDeleteDoc}
                  onExportToErp={onExportToErp}
                  erpExport={erpExport}
                />
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component='div'
        count={total}
        page={page}
        rowsPerPage={pageSize}
        rowsPerPageOptions={rowsPerPageOptions}
        labelRowsPerPage='Legajos por página:'
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
        onPageChange={(_e, nextPage) => onPageChange(nextPage, pageSize)}
        onRowsPerPageChange={e => onPageChange(0, Number(e.target.value))}
      />

      <DocumentBundleDownloadDialog
        open={bundleDialogOpen}
        bundleInfo={bundleInfo}
        downloadingMode={downloadingMode}
        onClose={() => setBundleDialogOpen(false)}
        onSelectMode={handleSelectBundleMode}
      />
    </Box>
  )
}

export default ConciliatedCircuitsTable
