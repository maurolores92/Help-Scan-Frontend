import React, { useContext, useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { COMPANY_ERP_SYSTEM_OPTIONS, CompanyErpSystem } from 'src/types/apps/erpTypes'
import { useCompanyErpSettings } from './hooks/useCompanyErpSettings'

const erpSchema = yup.object({
  erpSystem: yup
    .string()
    .oneOf(['', ...COMPANY_ERP_SYSTEM_OPTIONS.map(opt => opt.value)], 'Elegí un sistema ERP válido')
    .defined()
})

type ErpFormValues = yup.InferType<typeof erpSchema>

/** Tarjeta de "Datos de la Empresa" para elegir el ERP que usa la compañía. */
export const CompanyErpSettingsCard = () => {
  const ability = useContext(AbilityContext)
  const canManage = ability.can('manage', 'company_profile')
  const { erpSystem, loading, saveSettings } = useCompanyErpSettings()

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm<ErpFormValues>({ resolver: yupResolver(erpSchema), defaultValues: { erpSystem: '' } })

  useEffect(() => {
    reset({ erpSystem: erpSystem ?? '' })
  }, [erpSystem, reset])

  const onSubmit = async (values: ErpFormValues) => {
    await saveSettings((values.erpSystem || null) as CompanyErpSystem | null)
  }

  return (
    <Card>
      <CardHeader
        title='Sistema ERP'
        subheader='Elegí el ERP que usa tu empresa para habilitar el envío de comprobantes validados desde la Bóveda de Documentos'
      />
      <Divider />
      <CardContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : (
          <Box component='form' onSubmit={handleSubmit(onSubmit)} noValidate>
            <Grid container spacing={4} sx={{ alignItems: 'flex-start' }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='erpSystem'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      disabled={!canManage}
                      label='ERP de la empresa'
                      error={Boolean(errors.erpSystem)}
                      helperText={
                        errors.erpSystem?.message ||
                        'Con un ERP elegido, las facturas, notas de crédito/débito y otros comprobantes de proveedores validados muestran el botón de envío'
                      }
                    >
                      <MenuItem value=''>Sin ERP (no mostrar botones de envío)</MenuItem>
                      {COMPANY_ERP_SYSTEM_OPTIONS.map(opt => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Alert severity='info' icon={<Icon icon='tabler:flask' />}>
                  Integración en <strong>modo demo</strong>: el envío registra la precarga en HelpScan Admin, todavía no se
                  conecta con el ERP.
                </Alert>
              </Grid>
              {canManage && (
                <Grid size={{ xs: 12 }} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type='submit'
                    variant='contained'
                    disabled={isSubmitting || !isDirty}
                    startIcon={
                      isSubmitting ? (
                        <CircularProgress size={16} color='inherit' />
                      ) : (
                        <Icon icon='tabler:device-floppy' />
                      )
                    }
                  >
                    {isSubmitting ? 'Guardando...' : 'Guardar Sistema ERP'}
                  </Button>
                </Grid>
              )}
            </Grid>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default CompanyErpSettingsCard
