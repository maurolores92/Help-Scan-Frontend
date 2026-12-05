import React, { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Collapse from '@mui/material/Collapse'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import { DataGrid } from '@mui/x-data-grid'
import Icon from 'src/@core/components/icon'
import ConfirmActionDialog from 'src/components/common/ConfirmActionDialog'
import DocumentDropzone from 'src/components/documents/DocumentDropzone'
import PdfViewerModal from 'src/components/documents/PdfViewerModal'
import DocumentValidationModal from 'src/components/documents/DocumentValidationModal'
import ConciliatedCircuitsTable from 'src/components/documents/ConciliatedCircuitsTable'
import DocumentStatsHeader from './DocumentStatsHeader'
import DocumentFilterToolbar from './DocumentFilterToolbar'
import DocumentQuotaBanner from './DocumentQuotaBanner'
import { buildDocumentsColumns } from './DocumentsListColumns'
import { useDocumentsManager } from './hooks/useDocumentsManager'
import { useErpExportFlow } from './hooks/useErpExportFlow'
import { DocumentDirectionView } from './documentDirectionViews'
import ErpExportFlow from 'src/components/documents/erp-export/ErpExportFlow'

/** `view`: vista filtrada por Operación (Compras / Ventas / Sin clasificar). Sin valor: todos los documentos. */
interface DocumentsListViewProps {
  view?: DocumentDirectionView
}

export const DocumentsListView = ({ view }: DocumentsListViewProps) => {
  const {
    data,
    facets,
    circuitSummary,
    uploaders,
    total,
    loading,
    conciliations,
    conciliationsTotal,
    conciliationsLoading,
    uploading,
    syncingFtp,
    validating,
    reprocessingId,
    myQuota,
    searchInput,
    setSearchInput,
    documentType,
    setDocumentType,
    circuitStatus,
    setCircuitStatus,
    purchaseOrderNumber,
    setPurchaseOrderNumber,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    fiscalDirection,
    setFiscalDirection,
    source,
    setSource,
    userIdFilter,
    setUserIdFilter,
    clientIdFilter,
    clearClientFilter,
    page,
    setPage,
    pageSize,
    setPageSize,
    showUpload,
    setShowUpload,
    previewDoc,
    setPreviewDoc,
    validatingDoc,
    setValidatingDoc,
    exportingFormat,
    docToDelete,
    setDocToDelete,
    isDeleting,
    selectedRowIds,
    setSelectedRowIds,
    isBulkDeleting,
    isBulkDeleteOpen,
    setIsBulkDeleteOpen,
    hasActiveFilters,
    loadData,
    handleResetFilters,
    handleUpload,
    handleSyncFtp,
    handleReprocess,
    handleDeleteConfirm,
    handleBulkDeleteConfirm,
    handleValidate,
    handleReject,
    handleExport
  } = useDocumentsManager(view?.fiscalDirection, view?.circuitScope)
  const erpFlow = useErpExportFlow()
  const { canExport, erpLabel, startExport } = erpFlow
  const [previewInitialTab, setPreviewInitialTab] = useState<'pdf' | 'extracted' | 'links' | 'ocr'>('pdf')
  const showConciliation = view?.key !== 'unclassified'
  const isCompleteConciliationView =
    circuitStatus === 'COMPLETE' || documentType === 'circuito_completo'

  const columns = useMemo(
    () =>
      buildDocumentsColumns(
        {
          onPreview: doc => {
            setPreviewInitialTab('pdf')
            setPreviewDoc(doc)
          },
          onViewLinks: doc => {
            setPreviewInitialTab('links')
            setPreviewDoc(doc)
          },
          onValidate: doc => setValidatingDoc(doc),
          onDelete: doc => setDocToDelete(doc),
          onExportToErp: startExport
        },
        { enabled: canExport, erpLabel },
        { showPurchaseCircuitColumn: showConciliation }
      ),
    [canExport, erpLabel, showConciliation, setDocToDelete, setPreviewDoc, setValidatingDoc, startExport]
  )

  return (
    <Box>
      <DocumentStatsHeader documents={data} total={total} />
      <DocumentQuotaBanner quota={myQuota} />

      <Card>
        <CardHeader
          title={view?.title ?? 'Bóveda de Documentos PDF'}
          subheader={
            view?.subheader ??
            'Detección automática en carpeta / SFTP, extracción OCR y búsqueda universal por cualquier dato'
          }
          avatar={view ? <Icon icon={view.icon} fontSize={26} /> : undefined}
        />

        <Collapse in={showUpload}>
          <Box sx={{ px: 4, pb: 4 }}>
            <DocumentDropzone onUpload={handleUpload} isUploading={uploading} />
          </Box>
        </Collapse>

        <DocumentFilterToolbar
          search={searchInput}
          onSearchChange={setSearchInput}
          documentType={documentType}
          onDocumentTypeChange={val => {
            setDocumentType(val)
            setPage(0)
            setSelectedRowIds([])
          }}
          facets={facets}
          showPurchaseCircuitFilter={showConciliation}
          circuitSummary={circuitSummary}
          circuitStatus={circuitStatus}
          onCircuitStatusChange={val => {
            setCircuitStatus(val)
            setPage(0)
            setSelectedRowIds([])
          }}
          purchaseOrderNumber={purchaseOrderNumber}
          onPurchaseOrderNumberChange={val => {
            setPurchaseOrderNumber(val)
            setPage(0)
            setSelectedRowIds([])
          }}
          dateFrom={dateFrom}
          onDateFromChange={val => {
            setDateFrom(val)
            setPage(0)
            setSelectedRowIds([])
          }}
          dateTo={dateTo}
          onDateToChange={val => {
            setDateTo(val)
            setPage(0)
            setSelectedRowIds([])
          }}
          fiscalDirection={fiscalDirection}
          fiscalDirectionLocked={Boolean(view)}
          onFiscalDirectionChange={val => {
            setFiscalDirection(val)
            setPage(0)
            setSelectedRowIds([])
          }}
          source={source}
          onSourceChange={val => {
            setSource(val)
            setPage(0)
            setSelectedRowIds([])
          }}
          userId={userIdFilter}
          onUserIdChange={val => {
            setUserIdFilter(val)
            setPage(0)
            setSelectedRowIds([])
          }}
          uploaders={uploaders}
          onResetFilters={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
          onToggleUpload={() => setShowUpload(prev => !prev)}
          showUpload={showUpload}
          onSyncFtp={handleSyncFtp}
          isSyncing={syncingFtp}
          onExport={handleExport}
          exportingFormat={exportingFormat}
          selectedCount={selectedRowIds.length}
        />

        {clientIdFilter && (
          <Box sx={{ px: 4, pb: 2, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Chip
              color='primary'
              variant='outlined'
              icon={<Icon icon='tabler:user-check' />}
              label={`Mostrando documentos del cliente #${clientIdFilter}`}
              onDelete={clearClientFilter}
            />
          </Box>
        )}

        {/* Barra de acción cuando hay documentos seleccionados */}
        {!isCompleteConciliationView && selectedRowIds.length > 0 && (
          <Box
            sx={{
              mx: 4,
              mb: 3,
              p: 2,
              px: 3,
              borderRadius: 1,
              bgcolor: theme =>
                theme.palette.mode === 'light' ? 'rgba(234, 84, 85, 0.08)' : 'rgba(234, 84, 85, 0.16)',
              border: 1,
              borderColor: 'error.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Chip
                label={selectedRowIds.length}
                color='error'
                size='small'
                sx={{ fontWeight: 700 }}
              />
              <Typography variant='body2' sx={{ fontWeight: 600, color: 'error.main' }}>
                {selectedRowIds.length === 1
                  ? 'documento seleccionado para acción masiva'
                  : 'documentos seleccionados para acción masiva'}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Button
                size='small'
                variant='outlined'
                color='secondary'
                onClick={() => setSelectedRowIds([])}
              >
                Deseleccionar
              </Button>
              <Button
                size='small'
                variant='contained'
                color='error'
                startIcon={<Icon icon='tabler:trash' />}
                onClick={() => setIsBulkDeleteOpen(true)}
                sx={{ fontWeight: 600 }}
              >
                Eliminar Seleccionados ({selectedRowIds.length})
              </Button>
            </Box>
          </Box>
        )}

        {isCompleteConciliationView ? (
          <ConciliatedCircuitsTable
            groups={conciliations}
            total={conciliationsTotal}
            loading={conciliationsLoading}
            page={page}
            pageSize={pageSize}
            rowsPerPageOptions={[10, 25, 50]}
            onPageChange={(nextPage, nextPageSize) => {
              setPage(nextPage)
              setPageSize(nextPageSize)
            }}
            onPreviewDoc={doc => {
              setPreviewInitialTab('pdf')
              setPreviewDoc(doc)
            }}
            onViewLinks={doc => {
              setPreviewInitialTab('links')
              setPreviewDoc(doc)
            }}
            onValidateDoc={doc => setValidatingDoc(doc)}
            onDeleteDoc={doc => setDocToDelete(doc)}
            onExportToErp={startExport}
            erpExport={{ enabled: canExport, erpLabel }}
          />
        ) : (
          <DataGrid
            rowHeight={54}
            columnHeaderHeight={44}
            rows={data}
            rowCount={total}
            columns={columns}
            loading={loading}
            paginationMode='server'
            paginationModel={{ page, pageSize }}
            onPaginationModelChange={model => {
              setPage(model.page)
              setPageSize(model.pageSize)
              setSelectedRowIds([])
            }}
            pageSizeOptions={[10, 25, 50]}
            checkboxSelection
            rowSelectionModel={{ type: 'include', ids: new Set(selectedRowIds) }}
            onRowSelectionModelChange={newSelection => {
              if (newSelection.type === 'exclude') {
                const excluded = newSelection.ids
                setSelectedRowIds(data.map(doc => doc.id).filter(id => !excluded.has(id)))
              } else {
                setSelectedRowIds(Array.from(newSelection.ids).map(id => Number(id)))
              }
            }}
            disableRowSelectionOnClick
            sx={{
              '& .MuiDataGrid-cell': {
                py: 0.5
              }
            }}
          />
        )}
      </Card>

      <PdfViewerModal
        open={Boolean(previewDoc)}
        document={previewDoc}
        initialTab={previewInitialTab}
        onClose={() => setPreviewDoc(null)}
        onReprocess={handleReprocess}
        onLinksChanged={loadData}
        reprocessing={Boolean(previewDoc && reprocessingId === previewDoc.id)}
      />

      <DocumentValidationModal
        open={Boolean(validatingDoc)}
        document={validatingDoc}
        onClose={() => setValidatingDoc(null)}
        onValidate={handleValidate}
        onReject={handleReject}
        isValidating={validating}
        onReprocess={handleReprocess}
        onLinksChanged={loadData}
        reprocessing={Boolean(validatingDoc && reprocessingId === validatingDoc.id)}
      />

      <ErpExportFlow
        target={erpFlow.target}
        step={erpFlow.step}
        erpLabel={erpLabel}
        isSending={erpFlow.isSending}
        onClose={erpFlow.closeFlow}
        onContinue={erpFlow.goToConfirm}
        onBack={erpFlow.backToPreview}
        onConfirm={erpFlow.confirmExport}
      />

      {/* Diálogo de confirmación para eliminación individual */}
      <ConfirmActionDialog
        open={Boolean(docToDelete)}
        title='¿Eliminar documento PDF?'
        content={`¿Estás seguro de que deseas eliminar permanentemente el documento "${docToDelete?.originalName}"? Esta acción borrará el archivo físico de la bóveda del servidor y liberará espacio en su plan.`}
        confirmText='Sí, eliminar'
        cancelText='Cancelar'
        color='error'
        loading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDocToDelete(null)}
      />

      {/* Diálogo de confirmación para eliminación masiva / múltiple */}
      <ConfirmActionDialog
        open={isBulkDeleteOpen}
        title={`¿Eliminar ${selectedRowIds.length} documentos PDF seleccionados?`}
        content={`¿Estás seguro de que deseas eliminar permanentemente los ${selectedRowIds.length} documentos seleccionados? Esta acción borrará los archivos físicos de la bóveda del servidor y liberará el almacenamiento correspondiente en su plan. Esta operación no se puede deshacer.`}
        confirmText={`Sí, eliminar ${selectedRowIds.length} documentos`}
        cancelText='Cancelar'
        color='error'
        loading={isBulkDeleting}
        onConfirm={handleBulkDeleteConfirm}
        onCancel={() => setIsBulkDeleteOpen(false)}
      />
    </Box>
  )
}

export default DocumentsListView
