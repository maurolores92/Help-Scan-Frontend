import React from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { DataGrid } from '@mui/x-data-grid'
import Icon from 'src/@core/components/icon'
import ConciliationGroupsPanel from 'src/components/documents/ConciliationGroupsPanel'
import { ConciliationLegColumn } from 'src/components/documents/conciliationLegColumns'
import { ConciliationGroupItem, DocumentItem } from 'src/store/apps/documents'
import { ClientDocumentItem, ClientDocumentsSummary } from 'src/types/apps/clientTypes'
import { ConciliationTab } from './hooks/useClientConciliationTabs'
import ClientDocumentTypeTabs from './components/ClientDocumentTypeTabs'
import { buildClientDocumentColumns } from './components/clientDocumentColumns'
import { CounterpartyRole } from '../counterpartyRoles'

interface ClientDetailDocumentsPanelProps {
  role?: CounterpartyRole
  documents: ClientDocumentItem[]
  total: number
  summary: ClientDocumentsSummary | null
  loading: boolean
  conciliations?: ConciliationGroupItem[]
  conciliationsTotal?: number
  loadingConciliations?: boolean
  /** Columnas de requisitos de la conciliación abierta (Nº de Remito, Nº de Factura de transporte...). */
  conciliationLegColumns?: ConciliationLegColumn[]
  conciliationTemplateId?: number
  /** Vista "Por Aprobar": legajos de Ventas completos sin validación humana. */
  conciliationPendingApproval?: boolean
  onConciliationApproved?: () => void
  /** Pestañas "Por Aprobar" y de cada conciliación del módulo, junto a las de tipo. */
  conciliationTabs?: ConciliationTab[]
  /** Pestaña abierta (tipo de comprobante o conciliación). */
  activeTab: string
  activeType: string
  roleFilter: 'all' | 'issuer' | 'recipient' | 'linked'
  searchInput: string
  page: number
  pageSize: number
  onTabChange: (nextTab: string) => void
  onRoleChange: (nextRole: 'all' | 'issuer' | 'recipient' | 'linked') => void
  onSearchChange: (val: string) => void
  onPageChange: (nextPage: number, nextPageSize: number) => void
  onPreviewPdf: (doc: ClientDocumentItem | DocumentItem) => void
  onViewLinks?: (doc: ClientDocumentItem | DocumentItem) => void
  onOpenValidation: (doc: ClientDocumentItem | DocumentItem) => void
}

export const ClientDetailDocumentsPanel: React.FC<ClientDetailDocumentsPanelProps> = ({
  role = 'customer',
  documents,
  total,
  summary,
  loading,
  conciliations = [],
  conciliationsTotal = 0,
  loadingConciliations = false,
  conciliationLegColumns,
  conciliationTemplateId,
  conciliationPendingApproval = false,
  onConciliationApproved,
  conciliationTabs,
  activeTab,
  activeType,
  roleFilter,
  searchInput,
  page,
  pageSize,
  onTabChange,
  onRoleChange,
  onSearchChange,
  onPageChange,
  onPreviewPdf,
  onViewLinks,
  onOpenValidation
}) => {
  const isSupplier = role === 'supplier'

  const columns = buildClientDocumentColumns({ onPreviewPdf, onViewLinks, onOpenValidation })

  return (
    <Card>
      <CardHeader
        title={isSupplier ? 'Comprobantes y Conciliación del Proveedor' : 'Comprobantes y Conciliación del Cliente'}
        subheader='Seguimiento de comprobantes, sus asociaciones y las conciliaciones configuradas por la empresa'
      />

      <ClientDocumentTypeTabs
        activeTab={activeTab}
        summary={summary}
        conciliationTabs={conciliationTabs}
        onTabChange={onTabChange}
      />

      <Box sx={{ p: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField
          size='small'
          placeholder='Buscar por N° comprobante, emisor, receptor, orden de compra o archivo...'
          value={searchInput}
          onChange={e => onSearchChange(e.target.value)}
          slotProps={{ input: {
            startAdornment: (
              <InputAdornment position='start'>
                <Icon icon='tabler:search' fontSize={18} />
              </InputAdornment>
            ),
            endAdornment: searchInput ? (
              <InputAdornment position='end'>
                <IconButton size='small' onClick={() => onSearchChange('')}>
                  <Icon icon='tabler:x' fontSize={16} />
                </IconButton>
              </InputAdornment>
            ) : undefined
          } }}
          sx={{ flex: 1, minWidth: 240 }}
        />

        {activeType !== 'circuito_completo' && (
          <TextField
            select
            size='small'
            sx={{ minWidth: 210 }}
            label={isSupplier ? 'Rol del Proveedor' : 'Rol del Cliente'}
            value={roleFilter}
            onChange={e => onRoleChange(e.target.value as any)}
          >
            <MenuItem value='all'>Todos ({summary?.byRole?.all ?? 0})</MenuItem>
            <MenuItem value='recipient'>Destinatario ({summary?.byRole?.recipient ?? 0})</MenuItem>
            <MenuItem value='issuer'>Emisor ({summary?.byRole?.issuer ?? 0})</MenuItem>
            <MenuItem value='linked'>Asociado ({summary?.byRole?.linked ?? 0})</MenuItem>
          </TextField>
        )}
      </Box>

      {activeType === 'circuito_completo' ? (
        <ConciliationGroupsPanel
          pendingApproval={conciliationPendingApproval}
          onApproved={onConciliationApproved}
          groups={conciliations}
          legColumns={conciliationLegColumns}
          conciliationTemplateId={conciliationTemplateId}
          total={conciliationsTotal}
          loading={loadingConciliations}
          page={page}
          pageSize={pageSize}
          rowsPerPageOptions={[10, 15, 25, 50]}
          onPageChange={onPageChange}
          onPreviewDoc={doc => onPreviewPdf(doc)}
          onViewLinks={onViewLinks ? doc => onViewLinks(doc) : undefined}
          onValidateDoc={doc => onOpenValidation(doc)}
        />
      ) : (
        <DataGrid
          rowHeight={56}
          columnHeaderHeight={44}
          rows={documents}
          rowCount={total}
          columns={columns}
          loading={loading}
          paginationMode='server'
          paginationModel={{ page, pageSize }}
          onPaginationModelChange={model => onPageChange(model.page, model.pageSize)}
          pageSizeOptions={[10, 15, 25, 50]}
          disableRowSelectionOnClick
        />
      )}
    </Card>
  )
}

export default ClientDetailDocumentsPanel
