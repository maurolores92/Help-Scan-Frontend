import React, { useCallback, useContext, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import apiConnector from 'src/services/api.service'
import CompanyErpSettingsCard from './CompanyErpSettingsCard'

interface CompanyProfileData {
  id: number
  name: string
  slug: string
  legalName?: string | null
  tradeName?: string | null
  taxId?: string | null
  taxCondition?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
}

interface CompanyProfileFormValues {
  name: string
  legalName: string
  tradeName: string
  taxId: string
  taxCondition: string
  email: string
  phone: string
  address: string
}

interface ReclassifyResult {
  scannedCount: number
  updatedCount: number
  emittedCount: number
  receivedCount: number
  unknownCount: number
  linkedClientsCount?: number
  linkedSuppliersCount?: number
  autoLinkedDocumentsCount?: number
  deactivatedSelfClientsCount?: number
}

const TAX_CONDITION_OPTIONS = [
  'Responsable Inscripto',
  'Monotributista',
  'Exento',
  'Consumidor Final',
  'Sujeto No Categorizado'
]

const profileSchema = yup.object({
  name: yup.string().trim().required('El nombre comercial es obligatorio').max(150),
  legalName: yup.string().trim().max(200),
  tradeName: yup.string().trim().max(200),
  taxId: yup.string().trim().max(50),
  taxCondition: yup.string().trim().max(60),
  email: yup
    .string()
    .trim()
    .test('valid-email', 'Ingresá un correo válido', val => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)),
  phone: yup.string().trim().max(50),
  address: yup.string().trim().max(255)
})

const EMPTY_VALUES: CompanyProfileFormValues = {
  name: '',
  legalName: '',
  tradeName: '',
  taxId: '',
  taxCondition: '',
  email: '',
  phone: '',
  address: ''
}

const CompanyProfileView = () => {
  const ability = useContext(AbilityContext)
  const canManage = ability.can('manage', 'company_profile')

  const [loading, setLoading] = useState(true)
  const [reclassifying, setReclassifying] = useState(false)
  const [profileMeta, setProfileMeta] = useState<CompanyProfileData | null>(null)
  const [lastSummary, setLastSummary] = useState<ReclassifyResult | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<CompanyProfileFormValues>({
    resolver: yupResolver(profileSchema) as any,
    defaultValues: EMPTY_VALUES
  })

  const loadProfile = useCallback(async () => {
    setLoading(true)
    try {
      const res: CompanyProfileData = await apiConnector.get('/companies/my-profile')
      setProfileMeta(res)
      reset({
        name: res.name || '',
        legalName: res.legalName || '',
        tradeName: res.tradeName || '',
        taxId: res.taxId || '',
        taxCondition: res.taxCondition || '',
        email: res.email || '',
        phone: res.phone || '',
        address: res.address || ''
      })
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'No se pudieron cargar los datos de la empresa')
    } finally {
      setLoading(false)
    }
  }, [reset])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const onSubmit = async (values: CompanyProfileFormValues) => {
    if (!canManage) return
    try {
      const res: { profile: CompanyProfileData } & ReclassifyResult = await apiConnector.patch(
        '/companies/my-profile',
        values
      )
      if (res?.profile) {
        setProfileMeta(res.profile)
      }
      setLastSummary({
        scannedCount: res.scannedCount ?? 0,
        updatedCount: res.updatedCount ?? 0,
        emittedCount: res.emittedCount ?? 0,
        receivedCount: res.receivedCount ?? 0,
        unknownCount: res.unknownCount ?? 0,
        linkedClientsCount: res.linkedClientsCount ?? 0,
        linkedSuppliersCount: res.linkedSuppliersCount ?? 0,
        autoLinkedDocumentsCount: res.autoLinkedDocumentsCount ?? 0,
        deactivatedSelfClientsCount: res.deactivatedSelfClientsCount ?? 0
      })
      toast.success(
        res.updatedCount > 0
          ? `Datos guardados y ${res.updatedCount} comprobante(s) reclasificado(s)`
          : 'Datos de la empresa guardados correctamente'
      )
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Error al guardar los datos de la empresa')
    }
  }

  const handleReclassifyOnly = async () => {
    if (!canManage) return
    setReclassifying(true)
    try {
      const res: ReclassifyResult = await apiConnector.post('/companies/my-profile/reclassify', {})
      setLastSummary(res)
      toast.success(
        `Análisis completado sobre ${res.scannedCount} archivo(s): ${res.emittedCount} emitido(s), ${res.receivedCount} recibido(s)`
      )
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'No se pudieron reclasificar los comprobantes')
    } finally {
      setReclassifying(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <Card>
          <CardHeader
            title='Datos de la Empresa'
            subheader='Identidad fiscal utilizada para distinguir automáticamente comprobantes emitidos por tu empresa vs. recibidos de proveedores o terceros'
            action={
              profileMeta?.slug ? (
                <Chip size='small' variant='outlined' color='primary' label={`Tenant: ${profileMeta.slug}`} />
              ) : undefined
            }
          />
          <Divider />
          <CardContent>
            {!canManage && (
              <Alert severity='warning' sx={{ mb: 4 }}>
                Tenés acceso de solo lectura. Solamente un administrador con permiso para editar Datos de la Empresa puede modificar esta información.
              </Alert>
            )}

            <Alert severity='info' sx={{ mb: 5 }}>
              <strong>¿Cómo clasifica HelpScan Admin?</strong> Al analizar cada PDF, compara el <strong>CUIT</strong>, la <strong>Razón Social / Nombre</strong>, el <strong>Teléfono</strong> y la <strong>Dirección</strong> contra esta ficha: si coincide con el <strong>Emisor</strong> se marca como <strong>Emitido</strong>; si coincide con el <strong>Receptor</strong> se marca como <strong>Recibido</strong> (sin crear a tu empresa como cliente).
            </Alert>

            <Box component='form' onSubmit={handleSubmit(onSubmit)} noValidate>
              <Grid container spacing={4}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='name'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        required
                        disabled={!canManage}
                        label='Nombre Comercial / Principal'
                        placeholder='Ej: HelpCopies S.A.'
                        error={Boolean(errors.name)}
                        helperText={errors.name?.message || 'Nombre visible de la empresa en comprobantes'}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='legalName'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        disabled={!canManage}
                        label='Razón Social (AFIP)'
                        placeholder='Ej: HELPCOPIES SOLUCIONES DIGITALES S.R.L.'
                        error={Boolean(errors.legalName)}
                        helperText={errors.legalName?.message || 'Denominación legal exacta que figura al pie/cabecera del PDF'}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Controller
                    name='tradeName'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        disabled={!canManage}
                        label='Nombre de Fantasía / Alias'
                        placeholder='Ej: HelpScan / HelpCopies'
                        error={Boolean(errors.tradeName)}
                        helperText={errors.tradeName?.message}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Controller
                    name='taxId'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        disabled={!canManage}
                        label='CUIT / CUIL'
                        placeholder='Ej: 30-71234567-9'
                        error={Boolean(errors.taxId)}
                        helperText={errors.taxId?.message || 'Clave principal de máxima precisión para detectar emisión o recepción'}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Controller
                    name='taxCondition'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        select
                        fullWidth
                        disabled={!canManage}
                        label='Condición frente al IVA'
                        error={Boolean(errors.taxCondition)}
                        helperText={errors.taxCondition?.message}
                      >
                        <MenuItem value=''>Sin especificar</MenuItem>
                        {TAX_CONDITION_OPTIONS.map(opt => (
                          <MenuItem key={opt} value={opt}>
                            {opt}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Controller
                    name='phone'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        disabled={!canManage}
                        label='Teléfono'
                        placeholder='Ej: +54 11 4000-0000'
                        error={Boolean(errors.phone)}
                        helperText={errors.phone?.message}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Controller
                    name='email'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        disabled={!canManage}
                        type='email'
                        label='Email Fiscal / Comercial'
                        placeholder='facturacion@empresa.com'
                        error={Boolean(errors.email)}
                        helperText={errors.email?.message}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Controller
                    name='address'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        disabled={!canManage}
                        label='Dirección Fiscal / Domicilio'
                        placeholder='Av. Corrientes 1234, CABA'
                        error={Boolean(errors.address)}
                        helperText={errors.address?.message}
                      />
                    )}
                  />
                </Grid>

                {lastSummary && (
                  <Grid size={{ xs: 12 }}>
                    <Alert severity='success' variant='outlined'>
                      <Stack direction='row' spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          Resumen de clasificación ({lastSummary.scannedCount} comprobantes):
                        </Typography>
                        <Chip size='small' color='info' label={`Emitidos: ${lastSummary.emittedCount}`} />
                        <Chip size='small' color='warning' label={`Recibidos: ${lastSummary.receivedCount}`} />
                        <Chip size='small' variant='outlined' label={`Sin definir: ${lastSummary.unknownCount}`} />
                        {Boolean(lastSummary.linkedClientsCount) && (
                          <Chip
                            size='small'
                            color='success'
                            variant='outlined'
                            label={`Clientes vinculados: ${lastSummary.linkedClientsCount}`}
                          />
                        )}
                        {Boolean(lastSummary.linkedSuppliersCount) && (
                          <Chip
                            size='small'
                            color='success'
                            variant='outlined'
                            label={`Proveedores vinculados: ${lastSummary.linkedSuppliersCount}`}
                          />
                        )}
                        {Boolean(lastSummary.autoLinkedDocumentsCount) && (
                          <Chip
                            size='small'
                            color='primary'
                            variant='outlined'
                            label={`Asociaciones OC/Facturas: ${lastSummary.autoLinkedDocumentsCount}`}
                          />
                        )}
                        {Boolean(lastSummary.deactivatedSelfClientsCount) && (
                          <Chip
                            size='small'
                            color='secondary'
                            variant='outlined'
                            label={`Clientes que eran tu empresa desactivados: ${lastSummary.deactivatedSelfClientsCount}`}
                          />
                        )}
                      </Stack>
                    </Alert>
                  </Grid>
                )}

                {canManage && (
                  <Grid size={{ xs: 12 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'flex-end' }}>
                      <Button
                        type='button'
                        variant='outlined'
                        color='secondary'
                        disabled={reclassifying || isSubmitting}
                        onClick={handleReclassifyOnly}
                        startIcon={
                          reclassifying ? (
                            <CircularProgress size={16} color='inherit' />
                          ) : (
                            <Icon icon='tabler:refresh' />
                          )
                        }
                      >
                        {reclassifying ? 'Reclasificando...' : 'Reclasificar Comprobantes Existentes'}
                      </Button>

                      <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isSubmitting || reclassifying}
                        startIcon={
                          isSubmitting ? (
                            <CircularProgress size={16} color='inherit' />
                          ) : (
                            <Icon icon='tabler:device-floppy' />
                          )
                        }
                      >
                        {isSubmitting ? 'Guardando...' : 'Guardar Datos de la Empresa'}
                      </Button>
                    </Stack>
                  </Grid>
                )}
              </Grid>
            </Box>
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12 }}>
        <CompanyErpSettingsCard />
      </Grid>
    </Grid>
  )
}

export default CompanyProfileView
