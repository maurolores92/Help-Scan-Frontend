import React from 'react'
import Link from 'next/link'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { GridColDef } from '@mui/x-data-grid'
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'
import Icon from 'src/@core/components/icon'
import { getInitials } from 'src/@core/utils/get-initials'
import { getImageUrl } from 'src/utils/api-url'
import DateTimeCell from '../components/DateTimeCell'
import {
  actionColors,
  actionLabels,
  actorTypeMeta,
  AuditActorInfo,
  formatEntityCategory,
  resolveActorType,
  resolveAuditActor,
  resolveRoleMeta
} from '../utils/auditFormatters'

const renderActorAvatar = (audit: any, actor: AuditActorInfo) => {
  if (actor.type !== 'USER') {
    const meta = actorTypeMeta[actor.type]

    return (
      <CustomAvatar skin='light' color={meta.color} sx={{ mr: 2.5, width: 38, height: 38 }}>
        <Icon icon={meta.icon} fontSize={20} />
      </CustomAvatar>
    )
  }

  const imgSrc = audit.user?.image ? getImageUrl(`users/${audit.user.image}`) : null
  if (imgSrc) return <CustomAvatar src={imgSrc} sx={{ mr: 2.5, width: 38, height: 38 }} />

  return (
    <CustomAvatar
      color='primary'
      sx={{ mr: 2.5, width: 38, height: 38, fontWeight: 500, fontSize: theme => theme.typography.body1.fontSize }}
    >
      {getInitials(actor.name)}
    </CustomAvatar>
  )
}

export const buildAuditColumns = (
  onOpenDetail: (row: any) => void,
  canViewUsers: boolean
): GridColDef[] => [
  {
    flex: 0.1,
    minWidth: 110,
    field: 'createdAt',
    headerName: 'Fecha',
    renderCell: ({ row }) => <DateTimeCell value={row.createdAt} />
  },
  {
    flex: 0.22,
    minWidth: 230,
    field: 'userName',
    headerName: 'Usuario',
    renderCell: ({ row }) => {
      const actor = resolveAuditActor(row)
      const linkToUser = canViewUsers && actor.type === 'USER' && row.userId

      return (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {renderActorAvatar(row, actor)}
          <Box sx={{ display: 'flex', alignItems: 'flex-start', flexDirection: 'column', overflow: 'hidden' }}>
            {linkToUser ? (
              <Typography
                noWrap
                component={Link}
                href={`/user/${row.userId}`}
                sx={{
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                {actor.name}
              </Typography>
            ) : (
              <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                {actor.name}
              </Typography>
            )}
            <Typography noWrap variant='body2' sx={{ color: 'text.disabled' }}>
              {actor.subtitle}
            </Typography>
          </Box>
        </Box>
      )
    }
  },
  {
    flex: 0.12,
    minWidth: 130,
    field: 'actorType',
    headerName: 'Origen',
    sortable: false,
    renderCell: ({ row }) => {
      const meta = actorTypeMeta[resolveActorType(row)]

      return (
        <CustomChip
          rounded
          size='small'
          skin='light'
          color={meta.color}
          label={meta.label}
          icon={<Icon icon={meta.icon} fontSize={16} />}
          sx={{ fontWeight: 600 }}
        />
      )
    }
  },
  {
    flex: 0.14,
    field: 'role',
    minWidth: 160,
    headerName: 'Rol',
    sortable: false,
    renderCell: ({ row }) => {
      const actor = resolveAuditActor(row)
      const meta = resolveRoleMeta(actor)

      return (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <CustomAvatar skin='light' sx={{ mr: 3, width: 30, height: 30 }} color={meta.color}>
            <Icon icon={meta.icon} fontSize={18} />
          </CustomAvatar>
          <Typography noWrap sx={{ color: 'text.secondary', textTransform: 'capitalize' }}>
            {actor.roleName}
          </Typography>
        </Box>
      )
    }
  },
  {
    flex: 0.12,
    minWidth: 135,
    field: 'action',
    headerName: 'Acción',
    renderCell: ({ row }) => (
      <CustomChip
        rounded
        size='small'
        label={actionLabels[row.action] || row.actionLabel || row.action}
        color={(actionColors[row.action] as any) || 'primary'}
        sx={{ fontWeight: 600 }}
      />
    )
  },
  {
    flex: 0.15,
    minWidth: 155,
    field: 'entity',
    headerName: 'Categoría',
    renderCell: ({ row }) => (
      <CustomChip
        rounded
        size='small'
        color='secondary'
        label={formatEntityCategory(row.entity)}
        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
      />
    )
  },
  {
    flex: 0.28,
    minWidth: 240,
    field: 'description',
    headerName: 'Descripción',
    renderCell: ({ row }) => (
      <Typography noWrap sx={{ color: 'text.secondary' }}>
        {row.description}
      </Typography>
    )
  },
  {
    flex: 0.08,
    minWidth: 80,
    sortable: false,
    field: 'actions',
    headerName: 'Acciones',
    renderCell: ({ row }) => (
      <Tooltip title='Detalle'>
        <IconButton size='small' color='primary' onClick={() => onOpenDetail(row)}>
          <Icon icon='tabler:eye' fontSize={20} />
        </IconButton>
      </Tooltip>
    )
  }
]

