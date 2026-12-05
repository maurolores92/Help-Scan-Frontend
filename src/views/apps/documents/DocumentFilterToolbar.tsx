import React, { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Menu from '@mui/material/Menu'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'
import Icon from 'src/@core/components/icon'
import SyncFtpButton from 'src/components/documents/SyncFtpButton'
import InboxUserFilterSelect from 'src/components/channels/InboxUserFilterSelect'
import { useAuth } from 'src/hooks/useAuth'
import { DocumentExportFormat, DocumentTypeFacet } from 'src/store/apps/documents'
import { ChannelUserRef } from 'src/types/apps/channelTypes'

interface DocumentFilterToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  documentType: string
  onDocumentTypeChange: (value: string) => void
  facets: DocumentTypeFacet[]
  showPurchaseCircuitFilter?: boolean
  circuitSummary?: { complete: number; incomplete: number }
  circuitStatus?: '' | 'COMPLETE' | 'INCOMPLETE'
  onCircuitStatusChange?: (value: '' | 'COMPLETE' | 'INCOMPLETE') => void
  purchaseOrderNumber?: string
  onPurchaseOrderNumberChange?: (value: string) => void
  dateFrom: string
  onDateFromChange: (value: string) => void
  dateTo: string
  onDateToChange: (value: string) => void
  status?: string
  onStatusChange?: (value: string) => void
  fiscalDirection?: string
  fiscalDirectionLocked?: boolean
  onFiscalDirectionChange?: (value: string) => void
  source: string
  onSourceChange: (value: string) => void
  userId?: number | ''
  onUserIdChange?: (value: number | '') => void
  uploaders?: ChannelUserRef[]
  onResetFilters: () => void
  hasActiveFilters: boolean
  onToggleUpload: () => void
  showUpload: boolean
  onSyncFtp: () => Promise<void> | void
  isSyncing: boolean
  onExport?: (format: DocumentExportFormat) => Promise<void> | void
  exportingFormat?: DocumentExportFormat | null
  selectedCount?: number
}

const TYPE_ICONS: Record<string, string> = {
  factura: 'tabler:file-invoice',
  nota_credito: 'tabler:file-minus',
  nota_debito: 'tabler:file-plus',
  presupuesto: 'tabler:file-dollar',
  nota_pedido: 'tabler:clipboard-list',
  remito: 'tabler:truck-delivery',
  recibo: 'tabler:receipt',
  orden_pago: 'tabler:cash-banknote',
  certificado_retencion: 'tabler:certificate',
  ticket_fiscal: 'tabler:ticket',
  transferencia_pago: 'tabler:arrows-exchange',
  orden_compra: 'tabler:shopping-cart',
  orden_servicio: 'tabler:tool',
  contrato: 'tabler:file-certificate',
  legajo: 'tabler:users',
  documento_general: 'tabler:file-text'
}

const formatDocumentTypeLabel = (raw: string) =>
  raw
    .replace(/_/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase())

export const DocumentFilterToolbar: React.FC<DocumentFilterToolbarProps> = ({
  search,
  onSearchChange,
  documentType,
  onDocumentTypeChange,
  facets,
  showPurchaseCircuitFilter = false,
  circuitSummary,
  circuitStatus = '',
  onCircuitStatusChange,
  purchaseOrderNumber = '',
  onPurchaseOrderNumberChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  fiscalDirection = '',
  fiscalDirectionLocked = false,
  onFiscalDirectionChange,
  source,
  onSourceChange,
  userId = '',
  onUserIdChange,
  uploaders = [],
  onResetFilters,
  hasActiveFilters,
  onToggleUpload,
  showUpload,
  onSyncFtp,
  isSyncing,
  onExport,
  exportingFormat = null,
  selectedCount = 0
}) => {
  const { user } = useAuth()
  const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null)
  const enabledModules =
    user?.company && typeof user.company === 'object' && Array.isArray(user.company.enabledModules)
      ? user.company.enabledModules
      : null
  const hasSftpModule = !enabledModules || enabledModules.includes('sftp')

  // Filtrar exclusivamente los tipos de documentos que realmente existen con conteo > 0
  const availableTypes = useMemo(() => {
    return (facets || []).filter(f => Boolean(f.value) && Number(f.count) > 0)
  }, [facets])

  // Total acumulado en las categorías existentes
  const totalCount = useMemo(() => {
    return availableTypes.reduce((sum, f) => sum + Number(f.count), 0)
  }, [availableTypes])

  return (
    <Box sx={{ p: 4, borderTop: 1, borderColor: 'divider' }}>
      {/* Botones de Categorías: Solo se muestran si existen tipos de documentos en la base de datos */}
      {(availableTypes.length > 0 || showPurchaseCircuitFilter) && (
        <Box sx={{ mb: 3.5 }}>
          <Typography
            variant='caption'
            sx={{
              display: 'block',
              fontWeight: 700,
              color: 'text.secondary',
              textTransform: 'uppercase',
              letterSpacing: 0.6,
              mb: 1.5
            }}
          >
            Tipos de Documentos:
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Button
              size='small'
              variant={!documentType && !circuitStatus ? 'contained' : 'outlined'}
              color={!documentType && !circuitStatus ? 'primary' : 'secondary'}
              onClick={() => {
                onDocumentTypeChange('')
                onCircuitStatusChange?.('')
              }}
              startIcon={<Icon icon='tabler:layout-grid' fontSize={16} />}
            >
              Todos ({totalCount})
            </Button>

            {availableTypes.map(facet => {
              const isSelected = documentType?.toLowerCase() === facet.value.toLowerCase()
              const icon = TYPE_ICONS[facet.value.toLowerCase()] || 'tabler:file-text'

              return (
                <Button
                  key={facet.value}
                  size='small'
                  variant={isSelected ? 'contained' : 'outlined'}
                  color={isSelected ? 'primary' : 'secondary'}
                  onClick={() => {
                    onCircuitStatusChange?.('')
                    onDocumentTypeChange(isSelected ? '' : facet.value)
                  }}
                  startIcon={<Icon icon={icon} fontSize={16} />}
                >
                  {formatDocumentTypeLabel(facet.value)} ({facet.count})
                </Button>
              )
            })}

            {showPurchaseCircuitFilter && (
              <Button
                size='small'
                variant={documentType === 'circuito_completo' ? 'contained' : 'outlined'}
                color='success'
                onClick={() => {
                  const nextSelected = documentType !== 'circuito_completo'
                  onDocumentTypeChange(nextSelected ? 'circuito_completo' : '')
                  onCircuitStatusChange?.('')
                }}
                startIcon={<Icon icon='tabler:circle-check' fontSize={16} />}
              >
                Conciliación Completa ({circuitSummary?.complete ?? 0})
              </Button>
            )}
          </Box>
        </Box>
      )}

      {/* Buscador Universal + Sincronización + Botón Carga */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 3,
          mb: 3
        }}
      >
        <TextField
          size='small'
          placeholder='Buscar por cualquier dato, texto del PDF, emisor, cliente, CUIT, ID de equipo, N° o monto...'
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          slotProps={{ input: {
            startAdornment: (
              <InputAdornment position='start'>
                <Icon icon='tabler:search' fontSize={18} />
              </InputAdornment>
            ),
            endAdornment: search ? (
              <InputAdornment position='end'>
                <IconButton size='small' onClick={() => onSearchChange('')}>
                  <Icon icon='tabler:x' fontSize={16} />
                </IconButton>
              </InputAdornment>
            ) : undefined
          } }}
          sx={{ flex: 1, minWidth: 280 }}
        />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          {hasSftpModule && <SyncFtpButton onSync={onSyncFtp} loading={isSyncing} />}

          {onExport && (
            <>
              <Button
                variant='outlined'
                color='secondary'
                disabled={Boolean(exportingFormat)}
                onClick={e => setExportAnchorEl(e.currentTarget)}
                startIcon={
                  exportingFormat ? (
                    <CircularProgress size={16} color='inherit' />
                  ) : (
                    <Icon icon='tabler:download' />
                  )
                }
                endIcon={<Icon icon='tabler:chevron-down' fontSize={16} />}
              >
                {exportingFormat
                  ? `Exportando ${exportingFormat.toUpperCase()}...`
                  : selectedCount > 0
                    ? `Exportar (${selectedCount})`
                    : 'Exportar'}
              </Button>
              <Menu
                anchorEl={exportAnchorEl}
                open={Boolean(exportAnchorEl)}
                onClose={() => setExportAnchorEl(null)}
              >
                <MenuItem
                  onClick={() => {
                    setExportAnchorEl(null)
                    onExport('xlsx')
                  }}
                >
                  <ListItemIcon>
                    <Icon icon='tabler:file-spreadsheet' fontSize={19} />
                  </ListItemIcon>
                  <ListItemText
                    primary='Excel (.xlsx)'
                    secondary={selectedCount > 0 ? `${selectedCount} seleccionados` : 'Planilla con totales y resumen'}
                  />
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setExportAnchorEl(null)
                    onExport('csv')
                  }}
                >
                  <ListItemIcon>
                    <Icon icon='tabler:file-type-csv' fontSize={19} />
                  </ListItemIcon>
                  <ListItemText primary='CSV (.csv)' secondary='Compatible con Tango / Softland / Bejerman' />
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setExportAnchorEl(null)
                    onExport('pdf')
                  }}
                >
                  <ListItemIcon>
                    <Icon icon='tabler:file-type-pdf' fontSize={19} />
                  </ListItemIcon>
                  <ListItemText primary='Reporte PDF (.pdf)' secondary='Listado apaisado listo para compartir' />
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setExportAnchorEl(null)
                    onExport('zip')
                  }}
                >
                  <ListItemIcon>
                    <Icon icon='tabler:file-zip' fontSize={19} />
                  </ListItemIcon>
                  <ListItemText primary='Paquete ZIP (.zip)' secondary='PDFs originales + índice CSV' />
                </MenuItem>
              </Menu>
            </>
          )}

          <Button
            variant={showUpload ? 'outlined' : 'contained'}
            color='primary'
            onClick={onToggleUpload}
            startIcon={<Icon icon={showUpload ? 'tabler:chevron-up' : 'tabler:upload'} />}
          >
            {showUpload ? 'Ocultar Carga' : 'Subir PDF'}
          </Button>
        </Box>
      </Box>

      {/* Filtros secundarios: N° O.C./Referencia, Origen, Usuario, Rango de Fechas */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: { xs: 'wrap', md: 'nowrap' },
          gap: 2,
          alignItems: 'center'
        }}
      >
        <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1.35 1 0' }, minWidth: { md: 155 } }}>
          <TextField
            fullWidth
            size='small'
            label='N° O.C. / Referencia'
            placeholder='Ej: OC-4819, REM-203'
            value={purchaseOrderNumber}
            onChange={e => onPurchaseOrderNumberChange?.(e.target.value)}
            slotProps={{ input: {
              startAdornment: (
                <InputAdornment position='start'>
                  <Icon icon='tabler:clipboard-check' fontSize={16} />
                </InputAdornment>
              ),
              endAdornment: purchaseOrderNumber ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={() => onPurchaseOrderNumberChange?.('')}>
                    <Icon icon='tabler:x' fontSize={14} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            } }}
          />
        </Box>

        <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '0.95 1 0' }, minWidth: { md: 115 } }}>
          <TextField
            select
            fullWidth
            size='small'
            label='Operación'
            value={fiscalDirection}
            disabled={fiscalDirectionLocked}
            onChange={e => onFiscalDirectionChange?.(e.target.value)}
          >
            <MenuItem value=''>Todas</MenuItem>
            <MenuItem value='EMITTED'>Emitidos</MenuItem>
            <MenuItem value='RECEIVED'>Recibidos</MenuItem>
            <MenuItem value='UNKNOWN'>Sin definir</MenuItem>
          </TextField>
        </Box>

        <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1.1 1 0' }, minWidth: { md: 130 } }}>
          <TextField
            select
            fullWidth
            size='small'
            label='Origen'
            value={source}
            onChange={e => onSourceChange(e.target.value)}
          >
            <MenuItem value=''>Todos los orígenes</MenuItem>
            <MenuItem value='APP_UPLOAD'>Subida Web</MenuItem>
            <MenuItem value='FTP'>SFTP / Bandeja</MenuItem>
            <MenuItem value='EMAIL'>Correo Electrónico</MenuItem>
            <MenuItem value='WHATSAPP'>WhatsApp Business</MenuItem>
            <MenuItem value='TELEGRAM'>Telegram Bot</MenuItem>
          </TextField>
        </Box>

        <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1.15 1 0' }, minWidth: { md: 135 } }}>
          <InboxUserFilterSelect
            fullWidth
            adminOnly={false}
            label='Usuario'
            usersList={uploaders}
            value={userId}
            onChange={val => onUserIdChange?.(val)}
          />
        </Box>

        <Box sx={{ flex: { xs: '1 1 45%', sm: '1 1 45%', md: '1 1 0' }, minWidth: { md: 130 } }}>
          <TextField
            fullWidth
            size='small'
            type='date'
            label='Fecha Desde'
            value={dateFrom}
            onChange={e => onDateFromChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Box>

        <Box sx={{ flex: { xs: '1 1 45%', sm: '1 1 45%', md: '1 1 0' }, minWidth: { md: 130 } }}>
          <TextField
            fullWidth
            size='small'
            type='date'
            label='Fecha Hasta'
            value={dateTo}
            onChange={e => onDateToChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Box>

        {hasActiveFilters && (
          <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
            <Tooltip title='Limpiar todos los filtros'>
              <IconButton
                color='secondary'
                onClick={onResetFilters}
                size='small'
                sx={{
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  width: 38,
                  height: 38
                }}
              >
                <Icon icon='tabler:filter-off' fontSize={19} />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default DocumentFilterToolbar
