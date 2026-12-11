import React from 'react'
import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Icon from 'src/@core/components/icon'
import { ClientDocumentsSummary } from 'src/types/apps/clientTypes'
import { ConciliationTab } from '../hooks/useClientConciliationTabs'

const DOCUMENT_TYPE_TABS: Array<{ code: string; label: string; icon: string }> = [
  { code: 'all', label: 'Todos', icon: 'tabler:files' },
  { code: 'factura', label: 'Facturas', icon: 'tabler:file-invoice' },
  { code: 'nota_credito', label: 'Notas de Crédito', icon: 'tabler:file-minus' },
  { code: 'nota_debito', label: 'Notas de Débito', icon: 'tabler:file-plus' },
  { code: 'presupuesto', label: 'Presupuestos', icon: 'tabler:calculator' },
  { code: 'remito', label: 'Remitos', icon: 'tabler:truck-delivery' },
  { code: 'recibo', label: 'Recibos', icon: 'tabler:receipt' },
  { code: 'orden_pago', label: 'Órdenes de Pago', icon: 'tabler:cash-banknote' },
  { code: 'certificado_retencion', label: 'Retenciones', icon: 'tabler:certificate' },
  { code: 'ticket_fiscal', label: 'Tickets Fiscales', icon: 'tabler:ticket' },
  { code: 'transferencia_pago', label: 'Transferencias', icon: 'tabler:arrows-exchange' },
  { code: 'orden_compra', label: 'Órdenes de Compra', icon: 'tabler:shopping-cart' },
  { code: 'nota_pedido', label: 'Notas de Pedido', icon: 'tabler:clipboard-list' },
  { code: 'orden_servicio', label: 'Órdenes de Servicio', icon: 'tabler:tool' },
  { code: 'contrato', label: 'Contratos', icon: 'tabler:file-text' },
  { code: 'legajo', label: 'Legajos / RRHH', icon: 'tabler:id-badge-2' },
  { code: 'documento_general', label: 'Generales', icon: 'tabler:file' }
]

interface Props {
  /** Pestaña abierta: un tipo de comprobante o una pestaña de conciliación. */
  activeTab: string
  summary: ClientDocumentsSummary | null
  /** "Por Aprobar" y una pestaña por conciliación del módulo, a continuación de los tipos. */
  conciliationTabs?: ConciliationTab[]
  onTabChange: (nextTab: string) => void
}

const TAB_SX = { minHeight: 46, textTransform: 'none', fontWeight: 600 } as const

/** Pestañas por tipo de comprobante (solo las que tienen documentos, más "Todos") y de conciliación. */
const ClientDocumentTypeTabs = ({ activeTab, summary, conciliationTabs = [], onTabChange }: Props) => {
  const byType = summary?.byType || {}

  return (
  <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
    <Tabs value={activeTab} onChange={(_e, val) => onTabChange(val)} variant='scrollable' scrollButtons='auto'>
      {DOCUMENT_TYPE_TABS.map(tab => {
        const count = tab.code === 'all' ? summary?.total ?? 0 : byType[tab.code] ?? 0
        if (tab.code !== 'all' && count === 0 && activeTab !== tab.code) {
          return null
        }

        return (
          <Tab
            key={tab.code}
            value={tab.code}
            icon={<Icon icon={tab.icon} fontSize={17} />}
            iconPosition='start'
            label={`${tab.label} (${count})`}
            sx={TAB_SX}
          />
        )
      })}
      {conciliationTabs.map(tab => (
        <Tab
          key={tab.value}
          value={tab.value}
          icon={<Icon icon={tab.icon} fontSize={17} />}
          iconPosition='start'
          label={tab.label}
          sx={{ ...TAB_SX, color: tab.color }}
        />
      ))}
    </Tabs>
  </Box>
  )
}

export default ClientDocumentTypeTabs
