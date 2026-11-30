import { DocumentFiscalDirection } from 'src/store/apps/documents'

export type DocumentDirectionViewKey = 'purchases' | 'sales' | 'unclassified'

export interface DocumentDirectionView {
  key: DocumentDirectionViewKey
  fiscalDirection: DocumentFiscalDirection
  title: string
  subheader: string
  icon: string
  path: string
}

/**
 * Vistas de la Bóveda de Documentos filtradas por Operación. Todas leen la misma base
 * ("Documentos PDF"); solo fijan el filtro de dirección fiscal.
 */
export const DOCUMENT_DIRECTION_VIEWS: Record<DocumentDirectionViewKey, DocumentDirectionView> = {
  purchases: {
    key: 'purchases',
    fiscalDirection: 'RECEIVED',
    title: 'Compras · Comprobantes Recibidos',
    subheader: 'Facturas, notas de crédito/débito, tickets, remitos y retenciones que te emiten tus proveedores',
    icon: 'tabler:shopping-cart',
    path: '/documents/purchases'
  },
  sales: {
    key: 'sales',
    fiscalDirection: 'EMITTED',
    title: 'Ventas · Comprobantes Emitidos',
    subheader: 'Comprobantes que emitió tu empresa a sus clientes',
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
