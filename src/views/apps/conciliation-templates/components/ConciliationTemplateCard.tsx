import React from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import CustomChip from 'src/@core/components/mui/chip'
import Icon from 'src/@core/components/icon'
import {
  ConciliationRequirement,
  ConciliationTemplate,
  CONCILIATION_CIRCUIT_SCOPE_LABELS,
  CONCILIATION_COUNTERPARTY_LABELS,
  CONCILIATION_DIRECTION_LABELS,
  CONCILIATION_DOCUMENT_TYPE_LABELS
} from 'src/types/apps/conciliationTemplateTypes'

interface Props {
  template: ConciliationTemplate
  canManage: boolean
  onEdit: (template: ConciliationTemplate) => void
  onDelete: (template: ConciliationTemplate) => void
}

const describeRequirement = (req: ConciliationRequirement) =>
  [
    CONCILIATION_DOCUMENT_TYPE_LABELS[req.documentType],
    req.fiscalDirection !== 'ANY' ? CONCILIATION_DIRECTION_LABELS[req.fiscalDirection] : null,
    req.counterparty !== 'ANY' ? CONCILIATION_COUNTERPARTY_LABELS[req.counterparty] : null,
    req.minCount > 1 ? `al menos ${req.minCount}` : null
  ]
    .filter(Boolean)
    .join(' · ')

/** Resumen de un tipo de conciliación: sus comprobantes requeridos unidos con "+". */
const ConciliationTemplateCard = ({ template, canManage, onEdit, onDelete }: Props) => (
  <Card variant='outlined' sx={{ height: '100%', opacity: template.isActive ? 1 : 0.65 }}>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            {template.name}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <CustomChip
              rounded
              size='small'
              skin='light'
              color={template.circuitScope === 'sales' ? 'success' : 'info'}
              label={CONCILIATION_CIRCUIT_SCOPE_LABELS[template.circuitScope ?? 'purchases']}
            />
            {template.isDefault && <CustomChip rounded size='small' skin='light' color='primary' label='Precargada' />}
            {!template.isActive && <CustomChip rounded size='small' skin='light' color='secondary' label='Inactiva' />}
          </Box>
        </Box>
        {canManage && (
          <Box sx={{ display: 'flex', flexShrink: 0 }}>
            <Tooltip title='Editar'>
              <IconButton size='small' onClick={() => onEdit(template)} aria-label={`Editar ${template.name}`}>
                <Icon icon='tabler:edit' fontSize={20} />
              </IconButton>
            </Tooltip>
            {!template.isDefault && (
              <Tooltip title='Eliminar'>
                <IconButton
                  size='small'
                  color='error'
                  onClick={() => onDelete(template)}
                  aria-label={`Eliminar ${template.name}`}
                >
                  <Icon icon='tabler:trash' fontSize={20} />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        )}
      </Box>

      {template.description && (
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 2 }}>
          {template.description}
        </Typography>
      )}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mt: 3 }}>
        {template.requirements.map((req, index) => (
          <React.Fragment key={req.key ?? index}>
            {index > 0 && (
              <Typography component='span' sx={{ fontWeight: 700, color: 'text.disabled' }}>
                +
              </Typography>
            )}
            <Tooltip title={describeRequirement(req)}>
              <CustomChip rounded size='small' skin='light' color='info' label={req.label} sx={{ fontWeight: 600 }} />
            </Tooltip>
          </React.Fragment>
        ))}
      </Box>
    </CardContent>
  </Card>
)

export default ConciliationTemplateCard
