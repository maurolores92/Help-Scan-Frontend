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
import {
  ConciliationGroupItem,
  DocumentItem,
  fetchDocumentById,
  rejectDocument,
  reprocessDocument,
  validateDocument,
  ValidateDocumentPayload
} from 'src/store/apps/documents'
import apiConnector from 'src/services/api.service'
import { ClientDocumentItem, ClientFormPayload } from 'src/types/apps/clientTypes'
import PdfViewerModal from 'src/components/documents/PdfViewerModal'
import DocumentValidationModal from 'src/components/documents/DocumentValidationModal'
import ClientFormDialog from '../ClientFormDialog'
import ClientDetailHeaderCard from './ClientDetailHeaderCard'
import ClientDetailDocumentsPanel from './ClientDetailDocumentsPanel'
import { COUNTERPARTY_ROLES, CounterpartyRole } from '../counterpartyRoles'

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
  const [circuitStatus, setCircuitStatus] = useState<'all' | 'COMPLETE' | 'INCOMPLETE'>('all')
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(15)

  const [editOpen, setEditOpen] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null)
  const [previewInitialTab, setPreviewInitialTab] = useState<'pdf' | 'extracted' | 'links' | 'ocr'>('pdf')
  const [validatingDoc, setValidatingDoc] = useState<DocumentItem | null>(null)
  const [clientConciliations, setClientConciliations] = useState<ConciliationGroupItem[]>([])
  const [clientConciliationsTotal, setClientConciliationsTotal] = useState(0)
  const [loadingClientConciliations, setLoadingClientConciliations] = useState(false)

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
        circuitStatus,
        search: debouncedSearch,
        page: page + 1,
        limit: pageSize
      })
    )
    if (activeType === 'circuito_completo') {
      setLoadingClientConciliations(true)
      apiConnector
        .get<{ data: ConciliationGroupItem[]; meta: { totalItems: number } }>(`/clients/${clientId}/conciliations`, {
          search: debouncedSearch || undefined,
          page: page + 1,
          limit: pageSize
        })
        .then(res => {
          setClientConciliations(res?.data || [])
          setClientConciliationsTotal(res?.meta?.totalItems || 0)
        })
        .catch(() => {
          setClientConciliations([])
          setClientConciliationsTotal(0)
        })
        .finally(() => {
          setLoadingClientConciliations(false)
        })
    }
  }, [dispatch, clientId, role, activeType, roleFilter, circuitStatus, debouncedSearch, page, pageSize])

  useEffect(() => {
    loadClientDetail()
  }, [loadClientDetail])

  const handleSync = async () => {
    try {
      setSyncing(true)
      const res: any = await dispatch(syncClientDocuments(clientId)).unwrap()
      toast.success(res?.message || 'Sincronización completada')
      loadClientDetail()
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
      loadClientDetail()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Error al actualizar cliente')
    }
  }

  const openFullDocument = async (row: { id: number }, mode: 'preview' | 'links' | 'validate') => {
    try {
      const fullDoc = await dispatch(fetchDocumentById(row.id)).unwrap()
      if (mode === 'preview') {
        setPreviewInitialTab('pdf')
        setPreviewDoc(fullDoc)
      } else if (mode === 'links') {
        setPreviewInitialTab('links')
        setPreviewDoc(fullDoc)
      } else {
        setValidatingDoc(fullDoc)
      }
    } catch {
      toast.error('No se pudo cargar el detalle completo del comprobante')
    }
  }

  const handleValidate = async (payload: ValidateDocumentPayload) => {
    try {
      await dispatch(validateDocument(payload)).unwrap()
      toast.success('Documento validado correctamente')
      setValidatingDoc(null)
      loadClientDetail()
    } catch (err: any) {
      toast.error(err?.message || 'Error al validar el documento')
    }
  }

  const handleReject = async (id: number, reason: string) => {
    try {
      await dispatch(rejectDocument({ id, reason })).unwrap()
      toast.success('Documento rechazado')
      setValidatingDoc(null)
      loadClientDetail()
    } catch (err: any) {
      toast.error(err?.message || 'Error al rechazar el documento')
    }
  }

  const handleReprocess = async (doc: DocumentItem) => {
    try {
      await dispatch(reprocessDocument(doc.id)).unwrap()
      toast.success(`Reprocesamiento iniciado para '${doc.originalName}'`)
      const refreshed = await dispatch(fetchDocumentById(doc.id))
        .unwrap()
        .catch(() => null)
      if (refreshed) setValidatingDoc(refreshed)
      loadClientDetail()
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo reprocesar el documento')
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
        conciliations={clientConciliations}
        conciliationsTotal={clientConciliationsTotal}
        loadingConciliations={loadingClientConciliations}
        activeType={activeType}
        roleFilter={roleFilter}
        circuitStatus={circuitStatus}
        searchInput={searchInput}
        page={page}
        pageSize={pageSize}
        onTypeChange={nextType => {
          setActiveType(nextType)
          if (nextType === 'circuito_completo') {
            setCircuitStatus('all')
          }
          setPage(0)
        }}
        onRoleChange={nextRole => {
          setRoleFilter(nextRole)
          setPage(0)
        }}
        onCircuitStatusChange={nextStatus => {
          setCircuitStatus(nextStatus)
          if (nextStatus !== 'all' && activeType === 'circuito_completo') {
            setActiveType('all')
          }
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
      />

      <PdfViewerModal
        open={Boolean(previewDoc)}
        document={previewDoc}
        initialTab={previewInitialTab}
        onClose={() => setPreviewDoc(null)}
        onReprocess={handleReprocess}
        onLinksChanged={loadClientDetail}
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
        onLinksChanged={loadClientDetail}
        reprocessing={Boolean(validatingDoc && reprocessingId === validatingDoc.id)}
      />
    </Box>
  )
}

export default ClientDetailView
