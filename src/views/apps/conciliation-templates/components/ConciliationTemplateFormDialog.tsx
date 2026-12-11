import React, { useEffect } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { yupResolver } from '@hookform/resolvers/yup'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import Icon from 'src/@core/components/icon'
import { ConciliationTemplate, ConciliationTemplatePayload } from 'src/types/apps/conciliationTemplateTypes'
import RequirementFieldRow from './RequirementFieldRow'
import CircuitScopeField from './CircuitScopeField'
import {
  buildFormDefaults,
  ConciliationTemplateFormValues,
  conciliationTemplateSchema,
  EMPTY_REQUIREMENT,
  REQUIREMENT_PRESETS
} from '../utils/conciliationTemplateForm'

interface Props {
  open: boolean
  template: ConciliationTemplate | null
  submitting: boolean
  onClose: () => void
  onSubmit: (payload: ConciliationTemplatePayload) => void
}

/** Alta y edición de un tipo de conciliación: nombre y comprobantes que la completan. */
const ConciliationTemplateFormDialog = ({ open, template, submitting, onClose, onSubmit }: Props) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ConciliationTemplateFormValues>({
    defaultValues: buildFormDefaults(template),
    resolver: yupResolver(conciliationTemplateSchema) as any
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'requirements' })

  useEffect(() => {
    if (open) reset(buildFormDefaults(template))
  }, [open, template, reset])

  const submit = (values: ConciliationTemplateFormValues) =>
    onSubmit({
      name: values.name.trim(),
      description: values.description?.trim() || null,
      circuitScope: values.circuitScope,
      isActive: values.isActive,
      requirements: values.requirements.map(req => ({ ...req, minCount: Number(req.minCount) }))
    })

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle>{template ? `Editar "${template.name}"` : 'Nueva conciliación'}</DialogTitle>
      <DialogContent dividers>
        <Box component='form' id='conciliation-template-form' onSubmit={handleSubmit(submit)} sx={{ display: 'grid', gap: 4 }}>
          <Controller
            name='name'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label='Nombre de la conciliación'
                placeholder='Ej: Conciliación de Logística'
                error={Boolean(errors.name)}
                helperText={errors.name?.message}
              />
            )}
          />
          <Controller
            name='description'
            control={control}
            render={({ field }) => <TextField {...field} fullWidth multiline minRows={2} label='Descripción (opcional)' />}
          />
          <CircuitScopeField control={control} disabled={Boolean(template?.isDefault)} />
          {!template?.isDefault && (
            <Controller
              name='isActive'
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                  label='Activa (aparece para elegir en Documentos)'
                />
              )}
            />
          )}

          <Box>
            <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
              Comprobantes que la completan
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary', mb: 3 }}>
              La conciliación queda completa cuando todos estos comprobantes están asociados entre sí.
            </Typography>
            {errors.requirements?.message && (
              <Alert severity='error' sx={{ mb: 3 }}>
                {errors.requirements.message}
              </Alert>
            )}
            <Box sx={{ display: 'grid', gap: 3 }}>
              {fields.map((field, index) => (
                <RequirementFieldRow
                  key={field.id}
                  index={index}
                  control={control}
                  errors={errors}
                  canRemove={fields.length > 1}
                  onRemove={() => remove(index)}
                />
              ))}
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 3 }}>
              {REQUIREMENT_PRESETS.map(preset => (
                <Button
                  key={preset.title}
                  size='small'
                  variant='tonal'
                  disabled={fields.length >= 10}
                  startIcon={<Icon icon='tabler:plus' fontSize={16} />}
                  onClick={() => append({ ...preset.requirement })}
                >
                  {preset.title}
                </Button>
              ))}
              <Button
                size='small'
                variant='outlined'
                disabled={fields.length >= 10}
                startIcon={<Icon icon='tabler:plus' fontSize={16} />}
                onClick={() => append({ ...EMPTY_REQUIREMENT })}
              >
                Otro comprobante
              </Button>
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 4, py: 3 }}>
        <Button variant='tonal' color='secondary' onClick={onClose} disabled={submitting}>
          Cancelar
        </Button>
        <Button type='submit' form='conciliation-template-form' variant='contained' disabled={submitting}>
          {template ? 'Guardar cambios' : 'Crear conciliación'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ConciliationTemplateFormDialog
