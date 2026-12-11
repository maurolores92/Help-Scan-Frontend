import React from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { Control, Controller, FieldErrors } from 'react-hook-form'
import Icon from 'src/@core/components/icon'
import {
  CONCILIATION_COUNTERPARTY_LABELS,
  CONCILIATION_DIRECTION_LABELS,
  CONCILIATION_DOCUMENT_TYPE_LABELS
} from 'src/types/apps/conciliationTemplateTypes'
import { ConciliationTemplateFormValues } from '../utils/conciliationTemplateForm'

interface Props {
  index: number
  control: Control<ConciliationTemplateFormValues>
  errors: FieldErrors<ConciliationTemplateFormValues>
  canRemove: boolean
  onRemove: () => void
}

const renderOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => (
    <MenuItem key={value} value={value}>
      {label}
    </MenuItem>
  ))

/** Un comprobante requerido por la conciliación: qué tipo, de qué dirección, de qué contraparte y cuántos. */
const RequirementFieldRow = ({ index, control, errors, canRemove, onRemove }: Props) => {
  const rowErrors = errors.requirements?.[index]

  return (
    <Box sx={{ p: 3, borderRadius: 1.5, border: theme => `1px solid ${theme.palette.divider}` }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
          Comprobante {index + 1}
        </Typography>
        <Tooltip title={canRemove ? 'Quitar comprobante' : 'La conciliación necesita al menos un comprobante'}>
          <span>
            <IconButton size='small' color='error' disabled={!canRemove} onClick={onRemove} aria-label='Quitar comprobante'>
              <Icon icon='tabler:trash' fontSize={18} />
            </IconButton>
          </span>
        </Tooltip>
      </Box>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Controller
            name={`requirements.${index}.label`}
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                size='small'
                label='Nombre visible'
                placeholder='Ej: Factura de transporte'
                error={Boolean(rowErrors?.label)}
                helperText={rowErrors?.label?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Controller
            name={`requirements.${index}.minCount`}
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                size='small'
                type='number'
                label='Cantidad mínima'
                slotProps={{ htmlInput: { min: 1, max: 20 } }}
                error={Boolean(rowErrors?.minCount)}
                helperText={rowErrors?.minCount?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Controller
            name={`requirements.${index}.documentType`}
            control={control}
            render={({ field }) => (
              <TextField {...field} select fullWidth size='small' label='Tipo de comprobante'>
                {renderOptions(CONCILIATION_DOCUMENT_TYPE_LABELS)}
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Controller
            name={`requirements.${index}.fiscalDirection`}
            control={control}
            render={({ field }) => (
              <TextField {...field} select fullWidth size='small' label='Dirección'>
                {renderOptions(CONCILIATION_DIRECTION_LABELS)}
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Controller
            name={`requirements.${index}.counterparty`}
            control={control}
            render={({ field }) => (
              <TextField {...field} select fullWidth size='small' label='Proveedor / cliente'>
                {renderOptions(CONCILIATION_COUNTERPARTY_LABELS)}
              </TextField>
            )}
          />
        </Grid>
      </Grid>
    </Box>
  )
}

export default RequirementFieldRow
