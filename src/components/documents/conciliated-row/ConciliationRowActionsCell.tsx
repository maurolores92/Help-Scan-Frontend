import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import TableCell from '@mui/material/TableCell'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import { ConciliationGroupItem, DocumentItem } from 'src/store/apps/documents'

interface Props {
  group: ConciliationGroupItem
  primaryDoc?: DocumentItem
  expanded: boolean
  onToggleExpand: () => void
  onDownloadBundle: (group: ConciliationGroupItem) => void
  onViewLinks?: (doc: DocumentItem) => void
  /** Solo en "Por Aprobar": valida el legajo completo y lo pasa a su conciliación. */
  onApprove?: (group: ConciliationGroupItem) => void
}

/** Acciones del legajo: aprobar (si corresponde), descargar, ver asociaciones y desplegar. */
const ConciliationRowActionsCell = ({
  group,
  primaryDoc,
  expanded,
  onToggleExpand,
  onDownloadBundle,
  onViewLinks,
  onApprove
}: Props) => (
  <TableCell align='center' sx={{ whiteSpace: 'nowrap', width: onApprove ? 220 : 130 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.35 }}>
      {onApprove && (
        <Tooltip title='Validar todos los comprobantes del legajo y pasarlo a su conciliación'>
          <Button
            size='small'
            variant='contained'
            color='success'
            onClick={() => onApprove(group)}
            startIcon={<Icon icon='tabler:check' fontSize={16} />}
            sx={{ mr: 0.5 }}
          >
            Aprobar
          </Button>
        </Tooltip>
      )}
      <Tooltip title='Descargar legajo completo (PDF unido o .zip)'>
        <IconButton size='small' color='primary' onClick={() => onDownloadBundle(group)}>
          <Icon icon='tabler:download' fontSize={19} />
        </IconButton>
      </Tooltip>
      {primaryDoc && onViewLinks && (
        <Tooltip title='Ver asociaciones del circuito'>
          <IconButton size='small' color='success' onClick={() => onViewLinks(primaryDoc)}>
            <Icon icon='tabler:link' fontSize={19} />
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title={expanded ? 'Ocultar comprobantes' : 'Desplegar comprobantes'}>
        <IconButton size='small' color='secondary' onClick={onToggleExpand}>
          <Icon icon={expanded ? 'tabler:eye-off' : 'tabler:list-details'} fontSize={19} />
        </IconButton>
      </Tooltip>
    </Box>
  </TableCell>
)

export default ConciliationRowActionsCell
