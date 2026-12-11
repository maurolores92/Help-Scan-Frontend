import React from 'react'
import Chip from '@mui/material/Chip'
import TableCell from '@mui/material/TableCell'
import Tooltip from '@mui/material/Tooltip'
import ReviewOutcomeIndicator from 'src/components/documents/validation/ReviewOutcomeIndicator'
import { ConciliationGroupItem } from 'src/store/apps/documents'

/** Celda "Validado" del legajo: todos validados (con quién y cuándo) o cuántos faltan. */
const ConciliationValidationCell = ({ group }: { group: ConciliationGroupItem }) => {
  const counter = `${group.validatedCount}/${group.totalCount}`

  if (group.allValidated) {
    const lastValidation = group.latestValidatedAt
      ? ` · Última validación: ${new Date(group.latestValidatedAt).toLocaleString('es-AR')}${
          group.latestValidatorLabel ? ` por ${group.latestValidatorLabel}` : ''
        }`
      : ''

    return (
      <TableCell align='center' sx={{ width: 92 }}>
        <ReviewOutcomeIndicator
          outcome='validated'
          reviewerName={group.latestValidatorLabel || null}
          tooltip={`Todos los comprobantes validados (${counter})${lastValidation}`}
        />
      </TableCell>
    )
  }

  return (
    <TableCell align='center' sx={{ width: 92 }}>
      <Tooltip title={`${group.validatedCount} de ${group.totalCount} comprobantes validados. Expandí la fila para validar los pendientes.`}>
        <Chip
          size='small'
          color={group.validatedCount > 0 ? 'warning' : 'default'}
          variant='outlined'
          label={counter}
          sx={{ height: 22, fontSize: '0.7rem', fontWeight: 700 }}
        />
      </Tooltip>
    </TableCell>
  )
}

export default ConciliationValidationCell
