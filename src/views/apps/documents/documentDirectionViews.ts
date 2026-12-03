import { DocumentFiscalDirection } from 'src/store/apps/documents'

export type DocumentDirectionViewKey = 'purchases' | 'sales' | 'unclassified'

export interface DocumentDirectionView {
  key: DocumentDirectionViewKey
  fiscalDirection: DocumentFiscalDirection
  circuitScope?: 'purchases' | 'sales'
  title: string
  subheader: string
  icon: string
  path: string
}

/**
 * Vistas de la Bóveda de Documentos filtradas por Operación / Circuito.
 */
export const DOCUMENT_DIRECTION_VIEWS: Record<DocumentDirectionViewKey, DocumentDirectionView> = {
  purchases: {
    key: 'purchases',
    fiscalDirection: 'RECEIVED',
    circuitScope: 'purchases',
    title: 'Compras · Proveedores',
    subheader:
      'Órdenes de compra emitidas a proveedores, remitos recibidos, facturas, notas de crédito/débito y retenciones',
    icon: 'tabler:shopping-cart',
    path: '/documents/purchases'
  },
  sales: {
    key: 'sales',
    fiscalDirection: 'EMITTED',
    circuitScope: 'sales',
    title: 'Ventas · Comprobantes Emitidos',
    subheader: 'Comprobantes emitidos a clientes y órdenes de compra recibidas de clientes',
    icon: 'tabler:receipt',
    path: '/documents/sales'
  },
  unclassified: {
    key: 'unclassified',
    fiscalDirection: 'UNKNOWN',
    title: 'Sin Clasificar',
    subheader:
      'Comprobantes en los que no se pudo determinar si los emitiste o los recibiste. Abrí cada uno con "Revisar y Validar" y elegí la Operación.',
    icon: 'tabler:help-hexagon',
    path: '/documents/unclassified'
  }
}
