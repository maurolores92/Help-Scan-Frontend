import React from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'
import Icon from 'src/@core/components/icon'
import { getInitials } from 'src/@core/utils/get-initials'
import { actorTypeMeta, resolveAuditActor, resolveRoleMeta } from '../utils/auditFormatters'

interface Props {
  audit: any
  payload: any
}

/** Tarjeta "Responsable" del detalle: persona, Helpscan AI o sistema, con su rol y origen. */
const AuditActorCard = ({ audit, payload }: Props) => {
  const actor = resolveAuditActor(audit)
  const roleMeta = resolveRoleMeta(actor)
  const originMeta = actorTypeMeta[actor.type]
  const triggeredByName: string | undefined = payload?.triggeredBy?.userName

  return (
    <Card variant='outlined' sx={{ p: 2.5, borderRadius: 2, height: '100%' }}>
      <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700, mb: 1.5, display: 'block' }}>
        RESPONSABLE
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <CustomAvatar skin='light' color={roleMeta.color} sx={{ width: 44, height: 44, fontWeight: 700 }}>
          {actor.type === 'USER' ? getInitials(actor.name) : <Icon icon={originMeta.icon} fontSize={22} />}
        </CustomAvatar>
        <Box sx={{ overflow: 'hidden' }}>
          <Typography variant='subtitle2' noWrap sx={{ fontWeight: 700 }}>
            {actor.name}
          </Typography>
          <Typography variant='caption' noWrap sx={{ color: 'text.secondary', display: 'block' }}>
            {actor.subtitle}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
        <CustomChip
          rounded
          size='small'
          skin='light'
          color={roleMeta.color}
          label={actor.roleName}
          icon={<Icon icon={roleMeta.icon} fontSize={16} />}
          sx={{ fontWeight: 600, textTransform: 'capitalize' }}
        />
        <CustomChip
          rounded
          size='small'
          skin='light'
          color={originMeta.color}
          label={actor.type === 'USER' ? 'Acción manual' : originMeta.label}
          icon={<Icon icon={originMeta.icon} fontSize={16} />}
          sx={{ fontWeight: 600 }}
        />
      </Box>
      {actor.type === 'AI' && triggeredByName && (
        <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mt: 1.5 }}>
          Proceso iniciado a partir de la carga de <strong>{triggeredByName}</strong>
        </Typography>
      )}
    </Card>
  )
}

export default AuditActorCard
