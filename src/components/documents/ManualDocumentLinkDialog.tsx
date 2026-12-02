import React, { useEffect, useMemo, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'
import apiConnector from 'src/services/api.service'
import { documentLinksApi } from 'src/services/documentLinks.service'

export interface LinkableDocumentCandidate {
  id: number
  clientId?: number | null
  originalName: string
  documentType?: string | null
  normalizedDocumentType?: string | null
  documentLetter?: string | null
  fiscalDirection?: string | null
  documentNumber?: string | null
  purchaseOrderNumber?: string | null
  documentDate?: string | null
  issuerName?: string | null
  recipientName?: string | null
  linkedCount?: number
}

interface ManualDocumentLinkDialogProps {
  open: boolean
  sourceDocument: LinkableDocumentCandidate | null
  clientId?: number | null
  alreadyLinkedIds?: number[]
  onClose: () => void
  onLinked: () => void
}

const LINK_TYPE_OPTIONS = [
  { value: '', label: 'Detectar automáticamente según tipo de comprobante' },
  { value: 'ORDER_FULFILLMENT', label: 'Cumplimiento de Orden / Presupuesto (Factura / Remito → OC)' },
  { value: 'BILLING_FROM_DELIVERY', label: 'Facturación de Remito (Factura → Remito)' },
  { value: 'CREDIT_NOTE_ADJUSTMENT', label: 'Nota de Crédito → Factura' },
  { value: 'DEBIT_NOTE_ADJUSTMENT', label: 'Nota de Débito → Factura' },
  { value: 'PAYMENT_IMPUTATION', label: 'Imputación de Pago / Cobro (Recibo / OP → Factura)' },
  { value: 'PAYMENT_EXECUTION', label: 'Medio de Pago de Orden / Recibo' },
  { value: 'GENERAL_RELATED', label: 'Relación Documental General' }
]

const CANDIDATE_TYPE_FILTERS = [
  { value: 'all', label: 'Todos los tipos' },
  { value: 'orden_compra', label: 'Órdenes de Compra' },
  { value: 'factura', label: 'Facturas / Tickets' },
  { value: 'remito', label: 'Remitos' }
]

function normalizeDocBucket(raw?: string | null): string {
  const val = String(raw || '').toLowerCase().trim().replace(/[\s-]+/g, '_')
  if (val.includes('orden_compra') || val === 'purchase_order' || val === 'oc') return 'orden_compra'
  if (val.includes('nota_cred')) return 'nota_credito'
  if (val.includes('nota_deb')) return 'nota_debito'
  if (val.includes('orden_pago')) return 'orden_pago'
  if (val.includes('retencion')) return 'certificado_retencion'
  if (val.includes('transferencia') || val.includes('deposito')) return 'transferencia_pago'
  if (val.includes('ticket') || val.includes('tique')) return 'ticket_fiscal'
  if (val.includes('factura')) return 'factura'
  if (val.includes('remito')) return 'remito'
  if (val.includes('recibo')) return 'recibo'
  if (val.includes('presupuesto') || val.includes('cotiz')) return 'presupuesto'
  if (val.includes('nota_pedido')) return 'nota_pedido'
  return val
}

function getCandidatePriority(sourceBucket: string, candidateBucket: string): number {
  if (sourceBucket === 'factura' || sourceBucket === 'ticket_fiscal') {
    if (candidateBucket === 'orden_compra') return 0
    if (candidateBucket === 'remito') return 1
    if (candidateBucket === 'presupuesto' || candidateBucket === 'nota_pedido') return 2
  }
  if (sourceBucket === 'orden_compra' || sourceBucket === 'nota_pedido' || sourceBucket === 'presupuesto') {
    if (candidateBucket === 'factura' || candidateBucket === 'ticket_fiscal') return 0
    if (candidateBucket === 'remito') return 1
  }
  if (sourceBucket === 'remito') {
    if (candidateBucket === 'factura' || candidateBucket === 'orden_compra') return 0
  }
  return 5
}

export const ManualDocumentLinkDialog: React.FC<ManualDocumentLinkDialogProps> = ({
  open,
  sourceDocument,
  clientId,
  alreadyLinkedIds = [],
  onClose,
  onLinked
}) => {
  const [candidates, setCandidates] = useState<LinkableDocumentCandidate[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [companyScope, setCompanyScope] = useState(false)
  const [typeFilter, setTypeFilter] = useState('all')
  const [linkType, setLinkType] = useState('')
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [liveLinkedIds, setLiveLinkedIds] = useState<number[]>(alreadyLinkedIds)

  const effectiveClientId = clientId || sourceDocument?.clientId || null
  const sourceBucket = normalizeDocBucket(sourceDocument?.normalizedDocumentType || sourceDocument?.documentType)

  useEffect(() => {
    if (!open || !sourceDocument) return
    setSelectedIds([])
    setLinkType('')
    setSearch('')
    setCompanyScope(!effectiveClientId)
    setLiveLinkedIds(alreadyLinkedIds)

    if (sourceBucket === 'orden_compra') setTypeFilter('factura')
    else if (sourceBucket === 'factura' || sourceBucket === 'ticket_fiscal') setTypeFilter('orden_compra')
    else setTypeFilter('all')

    documentLinksApi
      .getDocumentLinks(sourceDocument.id)
      .then(res => {
        const linked = (res.links || [])
          .map(l => l.relatedDocument?.id)
          .filter(Boolean) as number[]
        setLiveLinkedIds(linked)
      })
      .catch(() => null)
  }, [open, sourceDocument, effectiveClientId, alreadyLinkedIds, sourceBucket])

  useEffect(() => {
    if (!open || !sourceDocument) return
    let active = true
    setLoading(true)

    const load = async () => {
      try {
        if (!companyScope && effectiveClientId) {
          const res = await apiConnector.get(`/clients/${effectiveClientId}/documents`, {
            limit: 100,
            page: 1
          })
          if (active) setCandidates(Array.isArray(res?.data) ? res.data : [])
        } else {
          const rows = await documentLinksApi.searchCompanyDocuments(search, 60)
          if (active) setCandidates(rows as unknown as LinkableDocumentCandidate[])
        }
      } catch {
        if (active) setCandidates([])
      } finally {
        if (active) setLoading(false)
      }
    }

    const timer = setTimeout(load, companyScope ? 250 : 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [open, sourceDocument, effectiveClientId, companyScope, search])

  const filteredCandidates = useMemo(() => {
    const excluded = new Set([sourceDocument?.id, ...liveLinkedIds].filter(Boolean) as number[])
    const q = search.trim().toLowerCase()

    const list = candidates.filter(c => {
      if (excluded.has(c.id)) return false
      const bucket = normalizeDocBucket(c.normalizedDocumentType || c.documentType)
      if (typeFilter === 'orden_compra' && bucket !== 'orden_compra') return false
      if (typeFilter === 'factura' && bucket !== 'factura' && bucket !== 'ticket_fiscal') return false
      if (typeFilter === 'remito' && bucket !== 'remito') return false

      if (!q) return true
      const text = [c.documentType, c.documentNumber, c.purchaseOrderNumber, c.originalName, c.issuerName, c.recipientName]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return text.includes(q)
    })

    return [...list].sort((a, b) => {
      const pA = getCandidatePriority(sourceBucket, normalizeDocBucket(a.normalizedDocumentType || a.documentType))
      const pB = getCandidatePriority(sourceBucket, normalizeDocBucket(b.normalizedDocumentType || b.documentType))
      if (pA !== pB) return pA - pB
      return (b.documentDate || '').localeCompare(a.documentDate || '')
    })
  }, [candidates, sourceDocument?.id, liveLinkedIds, search, typeFilter, sourceBucket])

  const toggleCandidate = (candidateId: number) => {
    setSelectedIds(prev =>
      prev.includes(candidateId) ? prev.filter(id => id !== candidateId) : [...prev, candidateId]
    )
  }

  const handleConfirm = async () => {
    if (!sourceDocument || selectedIds.length === 0) return
    setSaving(true)
    try {
      const entries = selectedIds.map(targetId => ({
        sourceDocumentId: sourceDocument.id,
        targetDocumentId: targetId,
        linkType: linkType || undefined,
        appliedAmount: null
      }))

      const res = await documentLinksApi.createBatchLinks(entries)
      if (res.createdCount > 0) {
        toast.success(
          res.createdCount === 1
            ? 'Comprobante asociado correctamente'
            : `${res.createdCount} comprobantes asociados correctamente`
        )
      }
      if (res.warnings?.length) {
        toast(res.warnings[0], { icon: '⚠️' })
      }
      if (res.skipped?.length) {
        toast.error(res.skipped[0].reason)
      }
      onLinked()
      onClose()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Error al asociar comprobantes')
    } finally {
      setSaving(false)
    }
  }

  if (!sourceDocument) return null

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='md'>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Icon icon='tabler:link-plus' fontSize={22} />
        <Box>
          <Typography variant='h6' sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            Asociar Comprobantes Manualmente
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            Origen: {(sourceDocument.documentType || 'DOCUMENTO').replace(/_/g, ' ').toUpperCase()}{' '}
            {sourceDocument.documentNumber ? `N° ${sourceDocument.documentNumber}` : sourceDocument.originalName}
            {sourceDocument.documentDate ? ` · ${sourceDocument.documentDate}` : ''}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              size='small'
              sx={{ flex: 1, minWidth: 200 }}
              placeholder='Buscar por N° comprobante, N° OC, emisor, receptor...'
              value={search}
              onChange={e => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <Icon icon='tabler:search' fontSize={17} />
                  </InputAdornment>
                )
              }}
            />

            <TextField
              select
              size='small'
              sx={{ minWidth: 185 }}
              label='Filtrar tipo'
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
            >
              {CANDIDATE_TYPE_FILTERS.map(opt => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size='small'
              sx={{ minWidth: 235 }}
              label='Tipo de Relación'
              value={linkType}
              onChange={e => setLinkType(e.target.value)}
            >
              {LINK_TYPE_OPTIONS.map(opt => (
                <MenuItem key={opt.value || 'auto'} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>

            {effectiveClientId && (
              <Button
                size='small'
                variant={companyScope ? 'contained' : 'outlined'}
                color='secondary'
                onClick={() => setCompanyScope(prev => !prev)}
                startIcon={<Icon icon={companyScope ? 'tabler:building' : 'tabler:user'} fontSize={16} />}
              >
                {companyScope ? 'Toda la compañía' : 'Solo este cliente'}
              </Button>
            )}
          </Box>

          {loading ? (
            <Box sx={{ py: 5, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress size={28} />
            </Box>
          ) : filteredCandidates.length === 0 ? (
            <Alert severity='info'>
              No se encontraron comprobantes disponibles para asociar con este filtro. Probá cambiar el filtro de tipo a &ldquo;Todos los tipos&rdquo; o buscar en toda la compañía.
            </Alert>
          ) : (
            <Box sx={{ maxHeight: 350, overflowY: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}>
              {filteredCandidates.map((cand, idx) => {
                const checked = selectedIds.includes(cand.id)
                const candTypeLabel = (cand.normalizedDocumentType || cand.documentType || 'DOCUMENTO')
                  .replace(/_/g, ' ')
                  .toUpperCase()

                return (
                  <React.Fragment key={cand.id}>
                    {idx > 0 && <Divider />}
                    <Box
                      onClick={() => toggleCandidate(cand.id)}
                      sx={{
                        p: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        bgcolor: checked ? 'action.selected' : 'transparent',
                        '&:hover': { bgcolor: checked ? 'action.selected' : 'action.hover' }
                      }}
                    >
                      <Checkbox checked={checked} size='small' />
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                          <Typography variant='body2' sx={{ fontWeight: 700 }} noWrap>
                            {candTypeLabel} {cand.documentLetter ? `(${cand.documentLetter})` : ''}
                          </Typography>
                          {cand.documentNumber && (
                            <Chip size='small' label={`N° ${cand.documentNumber}`} sx={{ height: 20 }} />
                          )}
                          {cand.purchaseOrderNumber && (
                            <Chip size='small' variant='outlined' label={`Ref OC: ${cand.purchaseOrderNumber}`} sx={{ height: 20 }} />
                          )}
                          {cand.fiscalDirection === 'EMITTED' && (
                            <Chip size='small' color='info' variant='outlined' label='Emitido' sx={{ height: 20 }} />
                          )}
                          {cand.fiscalDirection === 'RECEIVED' && (
                            <Chip size='small' color='warning' variant='outlined' label='Recibido' sx={{ height: 20 }} />
                          )}
                          {cand.documentDate && (
                            <Typography variant='caption' color='text.secondary'>
                              {cand.documentDate}
                            </Typography>
                          )}
                        </Box>
                        <Typography variant='caption' color='text.secondary' display='block' noWrap>
                          {cand.issuerName || '—'} → {cand.recipientName || '—'}
                          {cand.originalName ? ` · ${cand.originalName}` : ''}
                        </Typography>
                      </Box>
                    </Box>
                  </React.Fragment>
                )
              })}
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between' }}>
        <Typography variant='caption' color='text.secondary'>
          {selectedIds.length > 0
            ? `${selectedIds.length} comprobante(s) seleccionado(s)`
            : 'Seleccioná uno o más comprobantes para asociar'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant='outlined' color='secondary' onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button
            variant='contained'
            onClick={handleConfirm}
            disabled={saving || selectedIds.length === 0}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:check' />}
          >
            {saving ? 'Asociando...' : `Asociar (${selectedIds.length})`}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  )
}

export default ManualDocumentLinkDialog
