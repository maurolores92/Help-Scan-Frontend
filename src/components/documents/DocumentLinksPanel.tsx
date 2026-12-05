import React, { useCallback, useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'
import { documentLinksApi } from 'src/services/documentLinks.service'
import {
  DocumentItem,
  DocumentLinksResponse,
  DocumentLinkSuggestion
} from 'src/store/apps/documents'
import ManualDocumentLinkDialog from './ManualDocumentLinkDialog'

interface DocumentLinksPanelProps {
  document: DocumentItem
  onLinksChanged?: () => void
  onCountChange?: (count: number) => void
  onOpenDocument?: (documentId: number) => void
}

const MATCH_SOURCE_LABELS: Record<string, { label: string; color: 'success' | 'info' | 'default' }> = {
  AUTO_EXACT: { label: 'Auto IA', color: 'success' },
  SUGGESTED_ACCEPTED: { label: 'Sugerencia', color: 'info' },
  MANUAL: { label: 'Manual', color: 'default' }
}

const DIRECTION_LABEL: Record<string, string> = {
  EMITTED: 'Emitido',
  RECEIVED: 'Recibido'
}

export const DocumentLinksPanel: React.FC<DocumentLinksPanelProps> = ({
  document: doc,
  onLinksChanged,
  onCountChange,
  onOpenDocument
}) => {
  const [data, setData] = useState<DocumentLinksResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [busyId, setBusyId] = useState<number | string | null>(null)
  const [manualOpen, setManualOpen] = useState(false)

  const loadLinks = useCallback(async () => {
    if (!doc?.id) return
    setLoading(true)
    try {
      const res = await documentLinksApi.getDocumentLinks(doc.id)
      setData(res)
      onCountChange?.(res.links?.length || 0)
    } catch {
      toast.error('No se pudieron cargar las asociaciones del documento')
    } finally {
      setLoading(false)
    }
  }, [doc?.id, onCountChange])

  useEffect(() => {
    loadLinks()
  }, [loadLinks])

  const handleAcceptSuggestion = async (suggestion: DocumentLinkSuggestion) => {
    setBusyId(`sug-${suggestion.targetDocumentId}`)
    try {
      const res = await documentLinksApi.createLink(doc.id, {
        targetDocumentId: suggestion.targetDocumentId,
        linkType: suggestion.linkType,
        appliedAmount: null,
        matchSource: 'SUGGESTED_ACCEPTED',
        swapDirection: suggestion.swapDirection
      })
      toast.success('Comprobante asociado correctamente')
      if (res.warnings?.length) toast(res.warnings[0], { icon: '⚠️' })
      await loadLinks()
      onLinksChanged?.()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo asociar la sugerencia')
    } finally {
      setBusyId(null)
    }
  }

  const handleRunAutoMatch = async () => {
    setBusyId('auto')
    try {
      const res = await documentLinksApi.runAutoMatch(doc.id)
      if (res.autoMatchedCount > 0) {
        toast.success(`Se asociaron ${res.autoMatchedCount} comprobante(s) automáticamente`)
        await loadLinks()
        onLinksChanged?.()
      } else {
        toast('No hubo coincidencias exactas inequívocas; revisá las sugerencias o asociá manualmente.', {
          icon: 'ℹ️'
        })
      }
    } catch {
      toast.error('Error al ejecutar detección automática')
    } finally {
      setBusyId(null)
    }
  }

  const handleRemoveLink = async (linkId: number) => {
    setBusyId(`del-${linkId}`)
    try {
      await documentLinksApi.removeLink(doc.id, linkId)
      toast.success('Asociación eliminada')
      await loadLinks()
      onLinksChanged?.()
    } catch {
      toast.error('No se pudo eliminar la asociación')
    } finally {
      setBusyId(null)
    }
  }

  const links = data?.links || []
  const suggestions = data?.suggestions || []
  const alreadyLinkedIds = links.map(l => l.relatedDocument?.id).filter(Boolean) as number[]

  return (
    <Stack spacing={2.5}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
            Asociación y Trazabilidad Documental
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            Órdenes de compra, facturas, remitos y comprobantes relacionados
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            size='small'
            variant='outlined'
            onClick={handleRunAutoMatch}
            disabled={busyId === 'auto'}
            startIcon={<Icon icon='tabler:wand' fontSize={16} />}
          >
            Auto-detectar
          </Button>
          <Button
            size='small'
            variant='contained'
            onClick={() => setManualOpen(true)}
            startIcon={<Icon icon='tabler:link-plus' fontSize={16} />}
          >
            Asociar Comprobante
          </Button>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress size={26} />
        </Box>
      ) : (
        <>
          <Box>
            <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
              Documentos Asociados ({links.length})
            </Typography>
            {links.length === 0 ? (
              <Alert severity='info'>
                Este comprobante todavía no tiene documentos asociados.
              </Alert>
            ) : (
              <Stack spacing={1}>
                {links.map(link => {
                  const rel = link.relatedDocument
                  const badge = MATCH_SOURCE_LABELS[link.matchSource] || MATCH_SOURCE_LABELS.MANUAL
                  const dirLabel = rel?.fiscalDirection ? DIRECTION_LABEL[String(rel.fiscalDirection)] : null

                  return (
                    <Paper key={link.id} variant='outlined' sx={{ p: 1.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                            <Typography variant='body2' sx={{ fontWeight: 700 }}>
                              {(rel?.documentType || 'DOC').replace(/_/g, ' ').toUpperCase()}{' '}
                              {rel?.documentLetter ? `(${rel.documentLetter}) ` : ''}
                              {rel?.documentNumber ? `N° ${rel.documentNumber}` : `#${rel?.id}`}
                            </Typography>
                            <Chip size='small' label={link.linkTypeLabel} variant='outlined' sx={{ height: 20 }} />
                            <Chip size='small' label={badge.label} color={badge.color} sx={{ height: 20 }} />
                            {dirLabel && (
                              <Chip size='small' label={dirLabel} variant='outlined' sx={{ height: 20 }} />
                            )}
                          </Box>
                          <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>
                            {rel?.issuerName || '—'}
                            {rel?.recipientName ? ` → ${rel.recipientName}` : ''}
                            {` · ${rel?.documentDate || 'Sin fecha'}`}
                            {rel?.originalName ? ` · ${rel.originalName}` : ''}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          {onOpenDocument && rel?.id && (
                            <Tooltip title='Abrir documento asociado'>
                              <IconButton size='small' color='primary' onClick={() => onOpenDocument(rel.id)}>
                                <Icon icon='tabler:external-link' fontSize={18} />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title='Desvincular'>
                            <IconButton
                              size='small'
                              color='error'
                              disabled={busyId === `del-${link.id}`}
                              onClick={() => handleRemoveLink(link.id)}
                            >
                              <Icon icon='tabler:unlink' fontSize={18} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    </Paper>
                  )
                })}
              </Stack>
            )}
          </Box>

          {suggestions.length > 0 && (
            <>
              <Divider />
              <Box>
                <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                  Posibles Coincidencias Detectadas ({suggestions.length})
                </Typography>
                <Stack spacing={1}>
                  {suggestions.map(sug => {
                    const rel = sug.relatedDocument
                    return (
                      <Paper key={sug.targetDocumentId} variant='outlined' sx={{ p: 1.5, borderColor: 'info.light' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                              <Typography variant='body2' sx={{ fontWeight: 700 }}>
                                {(rel?.documentType || 'DOC').replace(/_/g, ' ').toUpperCase()}{' '}
                                {rel?.documentNumber ? `N° ${rel.documentNumber}` : `#${sug.targetDocumentId}`}
                              </Typography>
                              <Chip size='small' label={sug.linkTypeLabel} variant='outlined' sx={{ height: 20 }} />
                              <Chip size='small' color='info' label={`${sug.score}% coincidencia`} sx={{ height: 20 }} />
                            </Box>
                            <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>
                              {sug.reasons.join(' · ')}
                              {rel?.documentDate ? ` · Fecha: ${rel.documentDate}` : ''}
                            </Typography>
                          </Box>

                          <Button
                            size='small'
                            variant='outlined'
                            color='info'
                            disabled={busyId === `sug-${sug.targetDocumentId}`}
                            onClick={() => handleAcceptSuggestion(sug)}
                            startIcon={<Icon icon='tabler:check' fontSize={15} />}
                          >
                            Asociar
                          </Button>
                        </Box>
                      </Paper>
                    )
                  })}
                </Stack>
              </Box>
            </>
          )}
        </>
      )}

      <ManualDocumentLinkDialog
        open={manualOpen}
        sourceDocument={doc}
        clientId={doc.clientId}
        alreadyLinkedIds={alreadyLinkedIds}
        onClose={() => setManualOpen(false)}
        onLinked={() => {
          loadLinks()
          onLinksChanged?.()
        }}
      />
    </Stack>
  )
}

export default DocumentLinksPanel
