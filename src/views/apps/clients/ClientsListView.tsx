import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import { DataGrid } from '@mui/x-data-grid'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import ConfirmActionDialog from 'src/components/common/ConfirmActionDialog'
import { AppDispatch, RootState } from 'src/store'
import {
  clearSelectedClient,
  createClient,
  deleteClient,
  fetchClientById,
  fetchClients,
  syncClientDocuments,
  updateClient
} from 'src/store/apps/clients'
import { ClientFormPayload, ClientItem } from 'src/types/apps/clientTypes'
import ClientFormDialog from './ClientFormDialog'
import { COUNTERPARTY_ROLES, CounterpartyRole } from './counterpartyRoles'
import ClientDocumentsDialog from './ClientDocumentsDialog'
import ClientsFilterBar from './components/ClientsFilterBar'
import { buildClientListColumns } from './components/clientListColumns'

/** `role`: cartera a mostrar (clientes o proveedores); misma entidad, distinta marca. */
interface ClientsListViewProps {
  role?: CounterpartyRole
}

export const ClientsListView = ({ role = 'customer' }: ClientsListViewProps) => {
  const roleConfig = COUNTERPARTY_ROLES[role]
  const singularCap = roleConfig.singular.charAt(0).toUpperCase() + roleConfig.singular.slice(1)
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()
  const ability = useContext(AbilityContext)

  const { data, total, selectedClient, loading, saving, loadingDetail } = useSelector(
    (state: RootState) => state.clients
  )

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [carrierFilter, setCarrierFilter] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const [formOpen, setFormOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<ClientItem | null>(null)
  const [docsOpen, setDocsOpen] = useState(false)
  const [syncingClientId, setSyncingClientId] = useState<number | null>(null)
  const [clientToDelete, setClientToDelete] = useState<ClientItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const canCreate = ability.can('create', 'clients')
  const canUpdate = ability.can('update', 'clients')
  const canDelete = ability.can('delete', 'clients')

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput)
      setPage(0)
    }, 350)

    return () => clearTimeout(timer)
  }, [searchInput])

  const loadClients = useCallback(() => {
    dispatch(
      fetchClients({
        page: page + 1,
        limit: pageSize,
        search: debouncedSearch,
        isActive: statusFilter,
        isCarrier: role === 'supplier' ? carrierFilter : undefined,
        role
      })
    )
  }, [dispatch, page, pageSize, debouncedSearch, statusFilter, carrierFilter, role])

  useEffect(() => {
    loadClients()
  }, [loadClients])

  const handleOpenCreate = () => {
    setEditingClient(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (client: ClientItem) => {
    setEditingClient(client)
    setFormOpen(true)
  }

  const handleFormSubmit = async (payload: ClientFormPayload, id?: number) => {
    try {
      if (id) {
        const res: any = await dispatch(updateClient({ id, data: payload })).unwrap()
        const linked = res?.linkedDocumentsCount || 0
        toast.success(
          linked > 0
            ? `${singularCap} actualizado y ${linked} documento(s) asociado(s) por CUIT`
            : `${singularCap} actualizado correctamente`
        )
      } else {
        const res: any = await dispatch(createClient(payload)).unwrap()
        const linked = res?.linkedDocumentsCount || 0
        toast.success(
          linked > 0
            ? `${singularCap} creado y ${linked} documento(s) asociado(s) automáticamente por CUIT`
            : `${singularCap} creado correctamente`
        )
      }
      setFormOpen(false)
      loadClients()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || `Error al guardar ${roleConfig.singular}`)
    }
  }

  const handleViewDocuments = (client: ClientItem) => {
    setDocsOpen(true)
    dispatch(fetchClientById(client.id))
  }

  const handleSyncDocuments = async (clientId: number) => {
    try {
      setSyncingClientId(clientId)
      const res: any = await dispatch(syncClientDocuments(clientId)).unwrap()
      toast.success(res?.message || 'Sincronización finalizada')
      loadClients()
      if (docsOpen) {
        dispatch(fetchClientById(clientId))
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Error al asociar documentos')
    } finally {
      setSyncingClientId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!clientToDelete) return
    try {
      setIsDeleting(true)
      await dispatch(deleteClient(clientToDelete.id)).unwrap()
      toast.success(`${singularCap} '${clientToDelete.name}' eliminado`)
      setClientToDelete(null)
      loadClients()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || `No se pudo eliminar el ${roleConfig.singular}`)
    } finally {
      setIsDeleting(false)
    }
  }

  const columns = useMemo(
    () =>
      buildClientListColumns({
        roleConfig,
        singularCap,
        canUpdate,
        canDelete,
        syncingClientId,
        onViewDetail: row => router.push(`${roleConfig.basePath}/${row.id}`),
        onViewDocuments: handleViewDocuments,
        onSyncDocuments: handleSyncDocuments,
        onEdit: handleOpenEdit,
        onDelete: setClientToDelete
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canUpdate, canDelete, syncingClientId, roleConfig, singularCap]
  )

  return (
    <Box>
      <Card>
        <CardHeader
          title={roleConfig.title}
          subheader={roleConfig.subheader}
          action={
            canCreate ? (
              <Button
                variant='contained'
                color='primary'
                startIcon={<Icon icon='tabler:user-plus' />}
                onClick={handleOpenCreate}
              >
                Nuevo {singularCap}
              </Button>
            ) : undefined
          }
        />

        <ClientsFilterBar
          search={searchInput}
          onSearchChange={setSearchInput}
          statusFilter={statusFilter}
          onStatusChange={value => {
            setStatusFilter(value)
            setPage(0)
          }}
          carrierFilter={carrierFilter}
          onCarrierChange={
            role === 'supplier'
              ? value => {
                  setCarrierFilter(value)
                  setPage(0)
                }
              : undefined
          }
        />

        <DataGrid
          rowHeight={56}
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
          }}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
        />
      </Card>

      <ClientFormDialog
        open={formOpen}
        client={editingClient}
        saving={saving}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        defaultRole={role}
      />

      <ClientDocumentsDialog
        open={docsOpen}
        client={selectedClient}
        loading={loadingDetail}
        syncing={Boolean(selectedClient && syncingClientId === selectedClient.id)}
        onClose={() => {
          setDocsOpen(false)
          dispatch(clearSelectedClient())
        }}
        onSyncDocuments={handleSyncDocuments}
      />

      <ConfirmActionDialog
        open={Boolean(clientToDelete)}
        title={`¿Eliminar ${roleConfig.singular}?`}
        content={`¿Estás seguro de eliminar a "${clientToDelete?.name}" (${clientToDelete?.taxId})? Los comprobantes asociados no se eliminarán, únicamente quedarán sin ${roleConfig.singular} asignado.`}
        confirmText='Sí, eliminar'
        cancelText='Cancelar'
        color='error'
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setClientToDelete(null)}
      />
    </Box>
  )
}

export default ClientsListView
