import { DocumentArticleItem, DocumentItem } from 'src/store/apps/documents'
import { ErpExportKindConfig, ErpPreloadSectionId } from './erpExportConfig'

type FieldFormat = 'text' | 'money' | 'date' | 'percent'

interface FieldSpec {
  key: string
  label: string
  format?: FieldFormat
}

export interface ErpPreloadRow {
  label: string
  value: string
}

export interface ErpPreloadSection {
  id: ErpPreloadSectionId
  title: string
  icon: string
  rows: ErpPreloadRow[]
}

export interface ErpPreloadData {
  sections: ErpPreloadSection[]
  items: DocumentArticleItem[]
}

const SUPPLIER_CODE_PLACEHOLDER = 'Sin código asignado (se vinculará por CUIT)'

/** Código del proveedor en el ERP, cargado en la ficha del proveedor (Proveedores › Código ERP). */
const resolveSupplierErpCode = (doc: DocumentItem): string => doc.supplier?.erpCode?.trim() || SUPPLIER_CODE_PLACEHOLDER

const SECTION_SPECS: Record<ErpPreloadSectionId, { title: string; icon: string; fields: FieldSpec[] }> = {
  header: {
    title: 'Comprobante',
    icon: 'tabler:file-description',
    fields: [
      { key: 'documentLetter', label: 'Letra' },
      { key: 'afipVoucherCode', label: 'Código ARCA' },
      { key: 'pointOfSale', label: 'Punto de Venta' },
      { key: 'documentNumber', label: 'Número' },
      { key: 'documentDate', label: 'Fecha de Emisión', format: 'date' },
      { key: 'cae', label: 'CAE / CAI' },
      { key: 'caeDueDate', label: 'Vto. CAE / CAI', format: 'date' },
      { key: 'dueDate', label: 'Vencimiento de Pago', format: 'date' }
    ]
  },
  supplier: {
    title: 'Proveedor',
    icon: 'tabler:building-store',
    fields: [
      { key: 'issuerName', label: 'Razón Social' },
      { key: 'issuerTaxId', label: 'CUIT' },
      { key: 'issuerTaxCondition', label: 'Condición IVA' },
      { key: 'issuerIibb', label: 'N° Ingresos Brutos' }
    ]
  },
  withholdingAgent: {
    title: 'Agente de Retención',
    icon: 'tabler:building-bank',
    fields: [
      { key: 'issuerName', label: 'Razón Social' },
      { key: 'issuerTaxId', label: 'CUIT' }
    ]
  },
  amounts: {
    title: 'Importes e Impuestos',
    icon: 'tabler:calculator',
    fields: [
      { key: 'currency', label: 'Moneda' },
      { key: 'exchangeRate', label: 'Tipo de Cambio' },
      { key: 'net21', label: 'Neto Gravado 21%', format: 'money' },
      { key: 'iva21', label: 'IVA 21%', format: 'money' },
      { key: 'net105', label: 'Neto Gravado 10,5%', format: 'money' },
      { key: 'iva105', label: 'IVA 10,5%', format: 'money' },
      { key: 'net27', label: 'Neto Gravado 27%', format: 'money' },
      { key: 'iva27', label: 'IVA 27%', format: 'money' },
      { key: 'netAmount', label: 'Neto Gravado Total', format: 'money' },
      { key: 'taxAmount', label: 'Total IVA', format: 'money' },
      { key: 'exemptAmount', label: 'No Gravado / Exento', format: 'money' },
      { key: 'ivaPerception', label: 'Percepción IVA', format: 'money' },
      { key: 'iibbArbaPerception', label: 'Percep. IIBB ARBA', format: 'money' },
      { key: 'iibbAgipPerception', label: 'Percep. IIBB AGIP', format: 'money' },
      { key: 'iibbMultilateralPerception', label: 'Percep. IIBB Conv. Multilateral', format: 'money' },
      { key: 'internalTaxesAmount', label: 'Impuestos Internos', format: 'money' },
      { key: 'totalAmount', label: 'Total', format: 'money' }
    ]
  },
  withholding: {
    title: 'Retención',
    icon: 'tabler:receipt-tax',
    fields: [
      { key: 'taxType', label: 'Impuesto' },
      { key: 'regimeCode', label: 'Régimen' },
      { key: 'period', label: 'Período' },
      { key: 'taxableBase', label: 'Base Imponible', format: 'money' },
      { key: 'aliquotPct', label: 'Alícuota', format: 'percent' },
      { key: 'totalAmount', label: 'Importe Retenido', format: 'money' },
      { key: 'referenceNumber', label: 'Comprobante / OP de Origen' }
    ]
  },
  delivery: {
    title: 'Recepción',
    icon: 'tabler:truck',
    fields: [
      { key: 'purchaseOrderNumber', label: 'Orden de Compra' },
      { key: 'cotCode', label: 'COT' },
      { key: 'deliveryAddress', label: 'Domicilio de Entrega' },
      { key: 'carrierName', label: 'Transportista' },
      { key: 'packagesCount', label: 'Bultos' },
      { key: 'declaredValue', label: 'Valor Declarado', format: 'money' }
    ]
  },
  references: {
    title: 'Referencias',
    icon: 'tabler:link',
    fields: [
      { key: 'purchaseOrderNumber', label: 'Orden de Compra / Remito' },
      { key: 'associatedVoucherNumber', label: 'Comprobante Asociado' },
      { key: 'creditReason', label: 'Motivo' },
      { key: 'debitReason', label: 'Motivo' },
      { key: 'paymentTerms', label: 'Condición de Pago' }
    ]
  }
}

const isEmpty = (value: unknown) => value === null || value === undefined || String(value).trim() === ''

const formatValue = (value: unknown, format: FieldFormat = 'text', currency?: string | null): string => {
  if (format === 'money') {
    const amount = Number(value)
    if (Number.isNaN(amount)) return String(value)

    return `${currency || '$'} ${amount.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }
  if (format === 'date') {
    const date = new Date(String(value))

    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('es-AR', { timeZone: 'UTC' })
  }
  if (format === 'percent') return `${value}%`

  return String(value)
}

/** Prioriza el formulario validado por el usuario y cae al dato plano del documento. */
const buildValueResolver = (doc: DocumentItem) => {
  const formData = doc.formRecord?.formData || {}
  const docFields = doc as unknown as Record<string, unknown>

  return (key: string): unknown => (!isEmpty(formData[key]) ? formData[key] : docFields[key])
}

/**
 * Arma la vista previa de lo que quedaría precargado en el ERP para el comprobante.
 * Omite los campos vacíos y las secciones sin datos.
 */
export const buildErpPreloadData = (doc: DocumentItem, config: ErpExportKindConfig): ErpPreloadData => {
  const resolveValue = buildValueResolver(doc)
  const currency = resolveValue('currency') as string | null

  const sections = config.sections
    .map(sectionId => {
      const spec = SECTION_SPECS[sectionId]
      const rows = spec.fields
        .filter(field => !isEmpty(resolveValue(field.key)))
        .map(field => ({ label: field.label, value: formatValue(resolveValue(field.key), field.format, currency) }))
      if (sectionId === 'supplier') {
        rows.push({ label: 'Código de Proveedor en ERP', value: resolveSupplierErpCode(doc) })
      }

      return { id: sectionId, title: spec.title, icon: spec.icon, rows }
    })
    .filter(section => section.rows.length > 0)

  const rawItems = resolveValue('items')
  const items = config.showItems && Array.isArray(rawItems) ? (rawItems as DocumentArticleItem[]) : []

  return { sections, items }
}
