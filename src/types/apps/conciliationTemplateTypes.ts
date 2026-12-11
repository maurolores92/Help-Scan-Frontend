export type ConciliationDocumentType =
  | 'factura'
  | 'remito'
  | 'orden_compra'
  | 'nota_pedido'
  | 'presupuesto'
  | 'recibo'
  | 'orden_pago'
  | 'transferencia_pago'
  | 'nota_credito'
  | 'nota_debito'
  | 'certificado_retencion'

export type ConciliationDirection = 'ANY' | 'RECEIVED' | 'EMITTED'
export type ConciliationCounterparty = 'ANY' | 'CARRIER' | 'NON_CARRIER'

export interface ConciliationRequirement {
  key?: string
  label: string
  documentType: ConciliationDocumentType
  fiscalDirection: ConciliationDirection
  counterparty: ConciliationCounterparty
  minCount: number
}

/** Módulo de la conciliación: Compras (Proveedores) o Ventas (Clientes, con "Por Aprobar"). */
export type ConciliationCircuitScope = 'purchases' | 'sales'

export const CONCILIATION_CIRCUIT_SCOPE_LABELS: Record<ConciliationCircuitScope, string> = {
  purchases: 'Compras',
  sales: 'Ventas'
}

export interface ConciliationTemplate {
  id: number
  companyId: number
  name: string
  description: string | null
  circuitScope: ConciliationCircuitScope
  requirements: ConciliationRequirement[]
  isActive: boolean
  isDefault: boolean
  createdAt?: string
  updatedAt?: string
}

export interface ConciliationTemplatePayload {
  name: string
  description?: string | null
  circuitScope: ConciliationCircuitScope
  requirements: ConciliationRequirement[]
  isActive?: boolean
}

export const CONCILIATION_DOCUMENT_TYPE_LABELS: Record<ConciliationDocumentType, string> = {
  factura: 'Factura',
  remito: 'Remito',
  orden_compra: 'Orden de Compra',
  nota_pedido: 'Nota de Pedido',
  presupuesto: 'Presupuesto',
  recibo: 'Recibo',
  orden_pago: 'Orden de Pago',
  transferencia_pago: 'Transferencia / Pago',
  nota_credito: 'Nota de Crédito',
  nota_debito: 'Nota de Débito',
  certificado_retencion: 'Certificado de Retención'
}

export const CONCILIATION_DIRECTION_LABELS: Record<ConciliationDirection, string> = {
  ANY: 'Emitido o recibido',
  RECEIVED: 'Recibido (me lo emitieron)',
  EMITTED: 'Emitido (lo emití yo)'
}

export const CONCILIATION_COUNTERPARTY_LABELS: Record<ConciliationCounterparty, string> = {
  ANY: 'Cualquier proveedor / cliente',
  CARRIER: 'Solo transportistas',
  NON_CARRIER: 'Que no sea transportista'
}
