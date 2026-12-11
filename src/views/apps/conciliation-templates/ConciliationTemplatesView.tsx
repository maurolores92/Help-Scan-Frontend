import React, { useContext } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Icon from 'src/@core/components/icon'
import ConfirmActionDialog from 'src/components/common/ConfirmActionDialog'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import ConciliationTemplateCard from './components/ConciliationTemplateCard'
import ConciliationTemplateFormDialog from './components/ConciliationTemplateFormDialog'
import ConciliationTemplatesEmptyState from './components/ConciliationTemplatesEmptyState'
import { useConciliationTemplates } from './hooks/useConciliationTemplates'

/** Configuración → Conciliaciones: tipos de "conciliación completa" que define cada empresa. */
const ConciliationTemplatesView = () => {
  const ability = useContext(AbilityContext)
  const canManage = Boolean(ability?.can('manage', 'conciliation_templates'))
  const {
    templates,
    loading,
    submitting,
    formOpen,
    editingTemplate,
    templateToDelete,
    openCreate,
    openEdit,
    closeForm,
    saveTemplate,
    setTemplateToDelete,
    confirmDelete
  } = useConciliationTemplates()

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <Card>
          <CardHeader
            title='Conciliaciones'
            subheader='Definí qué comprobantes asociados entre sí forman una conciliación completa'
            avatar={<Icon icon='tabler:git-merge' fontSize={26} />}
            action={
              canManage && (
                <Button variant='contained' startIcon={<Icon icon='tabler:plus' />} onClick={openCreate}>
                  Nueva conciliación
                </Button>
              )
            }
          />
          <CardContent>
            <Alert severity='info' icon={<Icon icon='tabler:truck' />}>
              Para usar la "Factura de transporte", marcá a la empresa de transporte como <strong>Transportista</strong>{' '}
              en Proveedores.
            </Alert>
          </CardContent>
        </Card>
      </Grid>

      {loading && templates.length === 0 && (
        <Grid size={{ xs: 12 }} sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Grid>
      )}

      {!loading && templates.length === 0 && (
        <Grid size={{ xs: 12 }}>
          <ConciliationTemplatesEmptyState canManage={canManage} onCreate={openCreate} />
        </Grid>
      )}

      {templates.map(template => (
        <Grid key={template.id} size={{ xs: 12, md: 6, xl: 4 }}>
          <ConciliationTemplateCard
            template={template}
            canManage={canManage}
            onEdit={openEdit}
            onDelete={setTemplateToDelete}
          />
        </Grid>
      ))}

      <ConciliationTemplateFormDialog
        open={formOpen}
        template={editingTemplate}
        submitting={submitting}
        onClose={closeForm}
        onSubmit={saveTemplate}
      />

      <ConfirmActionDialog
        open={Boolean(templateToDelete)}
        title='Eliminar conciliación'
        content={`¿Eliminar "${templateToDelete?.name ?? ''}"? Los documentos y sus asociaciones no se modifican.`}
        confirmText='Eliminar'
        color='error'
        icon='tabler:trash'
        loading={submitting}
        onConfirm={confirmDelete}
        onCancel={() => setTemplateToDelete(null)}
      />
    </Grid>
  )
}

export default ConciliationTemplatesView
