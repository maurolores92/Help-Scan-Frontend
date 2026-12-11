import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'
import Icon from 'src/@core/components/icon'
import { ClientItem } from 'src/types/apps/clientTypes'
import { COUNTERPARTY_ROLES } from '../counterpartyRoles'
import CarrierChip from './CarrierChip'

interface ClientListColumnsOptions {
  roleConfig: (typeof COUNTERPARTY_ROLES)[keyof typeof COUNTERPARTY_ROLES]
  singularCap: string
  canUpdate: boolean
  canDelete: boolean
  syncingClientId: number | null
  onViewDetail: (row: ClientItem) => void
  onViewDocuments: (row: ClientItem) => void
  onSyncDocuments: (clientId: number) => void
  onEdit: (row: ClientItem) => void
  onDelete: (row: ClientItem) => void
}

/** Columnas del listado de clientes / proveedores (los transportistas llevan su chip junto al nombre). */
export const buildClientListColumns = ({
  roleConfig,
  singularCap,
  canUpdate,
  canDelete,
  syncingClientId,
  onViewDetail,
  onViewDocuments,
  onSyncDocuments,
  onEdit,
  onDelete
}: ClientListColumnsOptions): GridColDef[] => [
    {
      field: 'name',
      headerName: `${singularCap} / Razón Social`,
      flex: 0.25,
      minWidth: 220,
      renderCell: ({ row }: { row: ClientItem }) => (
        <Box sx={{ overflow: 'hidden' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <Typography variant='body2' noWrap sx={{ fontWeight: 600 }}>
              {row.name}
            </Typography>
            {row.isCarrier && <CarrierChip />}
          </Box>
          <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
            {[row.tradeName, row.taxCondition, row.erpCode ? `Cód: ${row.erpCode}` : '']
              .filter(Boolean)
              .join(' · ') || 'Sin categoría fiscal'}
          </Typography>
        </Box>
      )
    },
    {
      field: 'taxId',
      headerName: 'Identificación Fiscal',
      flex: 0.16,
      minWidth: 165,
      renderCell: ({ row }: { row: ClientItem }) => (
        <Box sx={{ overflow: 'hidden' }}>
          {row.taxId ? (
            <Typography variant='body2' noWrap sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
              {row.taxIdType ? `${row.taxIdType}: ` : ''}
              {row.taxId}
            </Typography>
          ) : (
            <Chip
              size='small'
              color='warning'
              variant='outlined'
              label='CUIT/CUIL pendiente'
              sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600 }}
            />
          )}
          {row.iibbNumber && (
            <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
              IIBB: {row.iibbNumber}
            </Typography>
          )}
        </Box>
      )
    },
    {
      field: 'email',
      headerName: 'Contacto / Domicilio',
      flex: 0.24,
      minWidth: 205,
      renderCell: ({ row }: { row: ClientItem }) => {
        const contactLine = row.email || row.contactName || row.phone || '—'
        const locationLine = [row.city, row.province].filter(Boolean).join(', ')
        const subLine = [row.phone && row.email ? row.phone : '', locationLine].filter(Boolean).join(' · ')

        return (
          <Box sx={{ overflow: 'hidden' }}>
            <Typography variant='body2' noWrap>
              {contactLine}
            </Typography>
            {subLine && (
              <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
                {subLine}
              </Typography>
            )}
          </Box>
        )
      }
    },
    {
      field: 'documentsCount',
      headerName: 'Documentos',
      flex: 0.12,
      minWidth: 120,
      align: 'center',
      headerAlign: 'center',
      renderCell: ({ row }: { row: ClientItem }) => {
        const count = row.documentsCount ?? 0

        return (
          <Chip
            size='small'
            color={count > 0 ? 'primary' : 'default'}
            variant='outlined'
            label={`${count} PDF${count === 1 ? '' : 's'}`}
            onClick={() => onViewDocuments(row)}
            sx={{ cursor: 'pointer', fontWeight: 600 }}
          />
        )
      }
    },
    {
      field: 'isActive',
      headerName: 'Estado',
      width: 110,
      align: 'center',
      headerAlign: 'center',
      renderCell: ({ row }: { row: ClientItem }) => (
        <Chip
          size='small'
          color={row.isActive ? 'success' : 'secondary'}
          label={row.isActive ? 'Activo' : 'Inactivo'}
        />
      )
    },
    {
      field: 'actions',
      headerName: 'Acciones',
      width: 195,
      sortable: false,
      renderCell: ({ row }: { row: ClientItem }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
          <Tooltip title={`Ver detalle del ${roleConfig.singular}`}>
            <IconButton size='small' color='primary' onClick={() => onViewDetail(row)}>
              <Icon icon='tabler:eye' fontSize={19} />
            </IconButton>
          </Tooltip>
          {canUpdate && (
            <Tooltip title='Asociar documentos pendientes por CUIL'>
              <IconButton
                size='small'
                color='info'
                disabled={syncingClientId === row.id}
                onClick={() => onSyncDocuments(row.id)}
              >
                <Icon icon='tabler:link' fontSize={19} />
              </IconButton>
            </Tooltip>
          )}
          {canUpdate && (
            <Tooltip title={`Editar ${roleConfig.singular}`}>
              <IconButton size='small' color='secondary' onClick={() => onEdit(row)}>
                <Icon icon='tabler:edit' fontSize={19} />
              </IconButton>
            </Tooltip>
          )}
          {canDelete && (
            <Tooltip title={`Eliminar ${roleConfig.singular}`}>
              <IconButton size='small' color='error' onClick={() => onDelete(row)}>
                <Icon icon='tabler:trash' fontSize={19} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      )
    }
  ]
