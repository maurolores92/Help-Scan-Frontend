import { DocumentItem } from 'src/store/apps/documents'
import { isDocumentHumanValidated } from 'src/components/documents/validation/documentValidationStatus'

export type ErpExportDocumentKind =
  | 'SUPPLIER_INVOICE'
  | 'SUPPLIER_CREDIT_NOTE'
  | 'SUPPLIER_DEBIT_NOTE'
  | 'EXPENSE_TICKET'
  | 'WITHHOLDING_CERTIFICATE'
  | 'SUPPLIER_DELIVERY_NOTE'

export type ErpPreloadSectionId =
  | 'header'
  | 'supplier'
  | 'withholdingAgent'
  | 'amounts'
  | 'withholding'
  | 'delivery'
  | 'references'

export interface ErpExportKindConfig {
  icon: string

  /** Sustantivo usado en tooltips y diálogos, ej: "factura de proveedor" */
  noun: string

  /** Módulo del ERP donde quedaría precargado el comprobante */
  erpModule: string
  sections: ErpPreloadSectionId[]
  showItems: boolean
}

export const ERP_EXPORT_KIND_CONFIG: Record<ErpExportDocumentKind, ErpExportKindConfig> = {
  SUPPLIER_INVOICE: {
    icon: 'tabler:file-invoice',
    noun: 'factura de proveedor',
    erpModule: 'Compras y Cuentas a Pagar',
    sections: ['header', 'supplier', 'amounts', 'references'],
    showItems: true
  },
  SUPPLIER_CREDIT_NOTE: {
    icon: 'tabler:file-minus',
    noun: 'nota de crédito de proveedor',
    erpModule: 'Compras y Cuentas a Pagar',
    sections: ['header', 'supplier', 'amounts', 'references'],
    showItems: true
  },
  SUPPLIER_DEBIT_NOTE: {
    icon: 'tabler:file-plus',
    noun: 'nota de débito de proveedor',
    erpModule: 'Compras y Cuentas a Pagar',
    sections: ['header', 'supplier', 'amounts', 'references'],
    showItems: true
  },
  EXPENSE_TICKET: {
    icon: 'tabler:ticket',
    noun: 'ticket de gasto',
    erpModule: 'Compras · Rendición de Gastos',
    sections: ['header', 'supplier', 'amounts'],
    showItems: true
  },
  WITHHOLDING_CERTIFICATE: {
    icon: 'tabler:certificate',
    noun: 'certificado de retención',
    erpModule: 'Tesorería y Cobranzas',
    sections: ['header', 'withholdingAgent', 'withholding'],
    showItems: false
  },
  SUPPLIER_DELIVERY_NOTE: {
    icon: 'tabler:truck-delivery',
    noun: 'remito de proveedor',
    erpModule: 'Compras · Recepción de Mercadería',
    sections: ['header', 'supplier', 'delivery'],
    showItems: true
  }
}

/** Mismo criterio que `resolveErpExportKind` del backend (document-erp-export.helper.ts). */
export const resolveErpExportKind = (documentType?: string | null): ErpExportDocumentKind | null => {
  const normalized = (documentType || '').toLowerCase().trim()
  if (!normalized) return null
  if (normalized.startsWith('nota_cred')) return 'SUPPLIER_CREDIT_NOTE'
  if (normalized.startsWith('nota_deb')) return 'SUPPLIER_DEBIT_NOTE'
  if (normalized.startsWith('factura')) return 'SUPPLIER_INVOICE'
  if (normalized.startsWith('ticket') || normalized.startsWith('tique')) return 'EXPENSE_TICKET'
  if (normalized.startsWith('certificado_retencion')) return 'WITHHOLDING_CERTIFICATE'
  if (normalized === 'remito') return 'SUPPLIER_DELIVERY_NOTE'

  return null
}

/** Validación humana: mismo criterio que la columna "Validado" del listado. */
export const isHumanValidated = (doc: DocumentItem): boolean => isDocumentHumanValidated(doc)

/**
 * Devuelve la configuración de precarga si el documento puede mostrarse con el botón de ERP
 * (recibido, validado y de un tipo soportado), o `null` en caso contrario.
 */
export const getErpExportConfig = (doc: DocumentItem): ErpExportKindConfig | null => {
  const kind = resolveErpExportKind(doc.documentType)
  if (!kind || !isHumanValidated(doc) || doc.fiscalDirection !== 'RECEIVED') return null

  return ERP_EXPORT_KIND_CONFIG[kind]
}
