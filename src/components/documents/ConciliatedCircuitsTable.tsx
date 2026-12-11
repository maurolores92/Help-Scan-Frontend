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
import Icon from 'src/@core/components/icon'
import { ConciliationGroupItem, DocumentItem } from 'src/store/apps/documents'
import { DocumentErpExportOptions } from 'src/views/apps/documents/DocumentActionsCell'
import ConciliatedCircuitRow from './ConciliatedCircuitRow'
import DocumentBundleDownloadDialog from './DocumentBundleDownloadDialog'
import { useConciliationBundleDownload } from './hooks/useConciliationBundleDownload'
import { ConciliationLegColumn, DEFAULT_CONCILIATION_LEG_COLUMNS } from './conciliationLegColumns'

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
  /** Columnas por requisito de la conciliación elegida; por defecto OC + Remito + Factura. */
  legColumns?: ConciliationLegColumn[]
  /** Conciliación abierta: la descarga del legajo incluye exactamente sus comprobantes. */
  conciliationTemplateId?: number
  /** Vista "Por Aprobar": acción para aprobar cada legajo. */
  onApprove?: (group: ConciliationGroupItem) => void
  /** Mensaje cuando no hay legajos. */
  emptyText?: string
}

type HeaderColumn = { key: string; label: string; align?: 'left' | 'center' | 'right' }

const LEADING_COLUMNS: HeaderColumn[] = [
  { key: 'expand', label: '' },
  { key: 'date', label: 'Fecha conciliación' },
  { key: 'issuer', label: 'Emisor' },
  { key: 'recipient', label: 'Receptor' }
]

const TRAILING_COLUMNS: HeaderColumn[] = [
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
  erpExport,
  legColumns = DEFAULT_CONCILIATION_LEG_COLUMNS,
  conciliationTemplateId,
  onApprove,
  emptyText = 'No se encontraron legajos completos con los filtros actuales.'
}) => {
  const COLUMNS: HeaderColumn[] = [...LEADING_COLUMNS, ...legColumns, ...TRAILING_COLUMNS]
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({})
  const bundleDownload = useConciliationBundleDownload(conciliationTemplateId)

  const toggleRow = (circuitKey: string) => {
    setExpandedKeys(prev => ({ ...prev, [circuitKey]: !prev[circuitKey] }))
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
                    {emptyText}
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
                  onDownloadBundle={bundleDownload.openForGroup}
                  onPreviewDoc={onPreviewDoc}
                  onViewLinks={onViewLinks}
                  onValidateDoc={onValidateDoc}
                  onDeleteDoc={onDeleteDoc}
                  onExportToErp={onExportToErp}
                  erpExport={erpExport}
                  legColumns={legColumns}
                  onApprove={onApprove}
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
        open={bundleDownload.dialogOpen}
        bundleInfo={bundleDownload.bundleInfo}
        downloadingMode={bundleDownload.downloadingMode}
        onClose={bundleDownload.closeDialog}
        onSelectMode={bundleDownload.selectMode}
      />
    </Box>
  )
}

export default ConciliatedCircuitsTable
