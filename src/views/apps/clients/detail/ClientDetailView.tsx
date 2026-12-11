import React, { useCallback, useContext, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import toast from 'react-hot-toast'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { AppDispatch, RootState } from 'src/store'
import { clearSelectedClient, fetchClientDocuments, syncClientDocuments, updateClient } from 'src/store/apps/clients'
import { ClientFormPayload } from 'src/types/apps/clientTypes'
import PdfViewerModal from 'src/components/documents/PdfViewerModal'
import DocumentValidationModal from 'src/components/documents/DocumentValidationModal'
import ClientFormDialog from '../ClientFormDialog'
import ClientDetailHeaderCard from './ClientDetailHeaderCard'
import ClientDetailDocumentsPanel from './ClientDetailDocumentsPanel'
import { COUNTERPARTY_ROLES, CounterpartyRole } from '../counterpartyRoles'
import { useClientConciliationTabs } from './hooks/useClientConciliationTabs'
import { useClientConciliations } from './hooks/useClientConciliations'
import { useClientDocumentActions } from './hooks/useClientDocumentActions'

/** `role`: define la ruta de regreso y los textos (cliente o proveedor). */
export const ClientDetailView = ({ clientId, role = 'customer' }: { clientId: number; role?: CounterpartyRole }) => {
  const roleConfig = COUNTERPARTY_ROLES[role]
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()
  const ability = useContext(AbilityContext)

  const {
    selectedClient,
    clientDocuments,
    clientDocumentsTotal,
    clientDocumentsSummary,
    loadingClientDocuments,
    saving
  } = useSelector((state: RootState) => state.clients)
  const { validating, reprocessingId } = useSelector((state: RootState) => state.documents)

  const [activeType, setActiveType] = useState('all')
  const [roleFilter, setRoleFilter] = useState<'all' | 'issuer' | 'recipient' | 'linked'>('all')
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(15)

  const [editOpen, setEditOpen] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const isConciliationView = activeType === 'circuito_completo'
  const clientConciliations = useClientConciliations({
    clientId,
    circuitScope: role === 'supplier' ? 'purchases' : 'sales',
    isOpen: isConciliationView,
    search: debouncedSearch,
    page,
    pageSize
  })
  const conciliationTabs = useClientConciliationTabs(clientConciliations, isConciliationView)

  const canUpdate = ability.can('update', 'clients')

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput)
      setPage(0)
    }, 350)

    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    return () => {
      dispatch(clearSelectedClient())
    }
  }, [dispatch])

  const loadClientDetail = useCallback(() => {
    if (!Number.isInteger(clientId) || clientId <= 0) return
    dispatch(
      fetchClientDocuments({
        id: clientId,
        documentType: activeType,
        role: roleFilter,
        search: debouncedSearch,
        page: page + 1,
        limit: pageSize
      })
    )
  }, [dispatch, clientId, activeType, roleFilter, debouncedSearch, page, pageSize])

  useEffect(() => {
    loadClientDetail()
  }, [loadClientDetail])

  /** Tras validar, asociar o editar: refresca comprobantes y legajos de conciliación. */
  const refreshClientDetail = () => {
    loadClientDetail()
    clientConciliations.reload()
  }

  const {
    previewDoc,
    previewInitialTab,
    validatingDoc,
    setPreviewDoc,
    setValidatingDoc,
    openFullDocument,
    handleValidate,
    handleReject,
    handleReprocess
  } = useClientDocumentActions(refreshClientDetail)

  const handleSync = async () => {
    try {
      setSyncing(true)
      const res: any = await dispatch(syncClientDocuments(clientId)).unwrap()
      toast.success(res?.message || 'Sincronización completada')
      refreshClientDetail()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Error al sincronizar')
    } finally {
      setSyncing(false)
    }
  }

  const handleEditSubmit = async (payload: ClientFormPayload) => {
    try {
      const res: any = await dispatch(updateClient({ id: clientId, data: payload })).unwrap()
      toast.success(res?.message || 'Cliente actualizado')
      setEditOpen(false)
      refreshClientDetail()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Error al actualizar cliente')
    }
  }

  if (loadingClientDocuments && !selectedClient) {
    return (
      <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!selectedClient) {
    return (
      <Alert
        severity='warning'
        action={
          <Button color='inherit' size='small' onClick={() => router.push(roleConfig.basePath)}>
            Volver a {roleConfig.title}
          </Button>
        }
      >
        No se encontró el {roleConfig.singular} solicitado en tu compañía.
      </Alert>
    )
  }

  return (
    <Box>
      <ClientDetailHeaderCard
        client={selectedClient}
        summary={clientDocumentsSummary}
        canUpdate={canUpdate}
        syncing={syncing}
        onBack={() => router.push(roleConfig.basePath)}
        onEdit={() => setEditOpen(true)}
        onSync={handleSync}
      />

      <ClientDetailDocumentsPanel
        role={role}
        documents={clientDocuments}
        total={clientDocumentsTotal}
        summary={clientDocumentsSummary}
        loading={loadingClientDocuments}
        conciliations={clientConciliations.groups}
        conciliationsTotal={clientConciliations.total}
        loadingConciliations={clientConciliations.loading}
        conciliationLegColumns={clientConciliations.legColumns}
        conciliationTemplateId={clientConciliations.selectedTemplateId}
        conciliationPendingApproval={clientConciliations.pendingApproval}
        onConciliationApproved={refreshClientDetail}
        conciliationTabs={conciliationTabs.tabs}
        activeTab={conciliationTabs.activeValue ?? activeType}
        activeType={activeType}
        roleFilter={roleFilter}
        searchInput={searchInput}
        page={page}
        pageSize={pageSize}
        onTabChange={nextTab => {
          setActiveType(conciliationTabs.selectTab(nextTab) ? 'circuito_completo' : nextTab)
          setPage(0)
        }}
        onRoleChange={nextRole => {
          setRoleFilter(nextRole)
          setPage(0)
        }}
        onSearchChange={val => setSearchInput(val)}
        onPageChange={(nextPage, nextPageSize) => {
          setPage(nextPage)
          setPageSize(nextPageSize)
        }}
        onPreviewPdf={doc => openFullDocument(doc, 'preview')}
        onViewLinks={doc => openFullDocument(doc, 'links')}
        onOpenValidation={doc => openFullDocument(doc, 'validate')}
      />

      <ClientFormDialog
        open={editOpen}
        client={selectedClient}
        saving={saving}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
        defaultRole={role}
      />

      <PdfViewerModal
        open={Boolean(previewDoc)}
        document={previewDoc}
        initialTab={previewInitialTab}
        onClose={() => setPreviewDoc(null)}
        onReprocess={handleReprocess}
        onLinksChanged={refreshClientDetail}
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
        onLinksChanged={refreshClientDetail}
        reprocessing={Boolean(validatingDoc && reprocessingId === validatingDoc.id)}
      />
    </Box>
  )
}

export default ClientDetailView
