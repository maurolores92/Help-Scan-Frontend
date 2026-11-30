import React from 'react'
import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { DocumentArticleItem } from 'src/store/apps/documents'

interface ErpPreloadItemsTableProps {
  items: DocumentArticleItem[]
}

const formatAmount = (value?: number | null) =>
  value === null || value === undefined || Number.isNaN(Number(value))
    ? '—'
    : Number(value).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Artículos del comprobante tal como se precargarían en el ERP. */
export const ErpPreloadItemsTable = ({ items }: ErpPreloadItemsTableProps) => (
  <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 3 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
      <Icon icon='tabler:list-details' fontSize={18} />
      <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
        Artículos ({items.length})
      </Typography>
    </Box>
    <TableContainer sx={{ maxHeight: 240 }}>
      <Table size='small' stickyHeader aria-label='Artículos a precargar'>
        <TableHead>
          <TableRow>
            <TableCell>Código</TableCell>
            <TableCell>Descripción</TableCell>
            <TableCell align='right'>Cant.</TableCell>
            <TableCell align='right'>Precio s/IVA</TableCell>
            <TableCell align='right'>IVA %</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={item.id ?? `${item.codigo}-${index}`}>
              <TableCell>{item.codigo || '—'}</TableCell>
              <TableCell>{item.nombre}</TableCell>
              <TableCell align='right'>{item.cantidad ?? '—'}</TableCell>
              <TableCell align='right'>{formatAmount(item.precioSinIva)}</TableCell>
              <TableCell align='right'>{item.ivaPorcentaje ?? '—'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Box>
)

export default ErpPreloadItemsTable
