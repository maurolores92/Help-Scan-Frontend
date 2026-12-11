import * as yup from 'yup'
import {
  ConciliationCircuitScope,
  ConciliationCounterparty,
  ConciliationDirection,
  ConciliationDocumentType,
  ConciliationRequirement,
  ConciliationTemplate,
  CONCILIATION_CIRCUIT_SCOPE_LABELS,
  CONCILIATION_COUNTERPARTY_LABELS,
  CONCILIATION_DIRECTION_LABELS,
  CONCILIATION_DOCUMENT_TYPE_LABELS
} from 'src/types/apps/conciliationTemplateTypes'

export interface ConciliationTemplateFormValues {
  name: string
  description: string
  circuitScope: ConciliationCircuitScope
  isActive: boolean
  requirements: ConciliationRequirement[]
}

const DOCUMENT_TYPES = Object.keys(CONCILIATION_DOCUMENT_TYPE_LABELS) as ConciliationDocumentType[]
const DIRECTIONS = Object.keys(CONCILIATION_DIRECTION_LABELS) as ConciliationDirection[]
const CIRCUIT_SCOPES = Object.keys(CONCILIATION_CIRCUIT_SCOPE_LABELS) as ConciliationCircuitScope[]
const COUNTERPARTIES = Object.keys(CONCILIATION_COUNTERPARTY_LABELS) as ConciliationCounterparty[]

export const conciliationTemplateSchema = yup.object({
  name: yup.string().trim().required('Poné un nombre, por ejemplo "Conciliación de Logística"').max(120),
  description: yup.string().trim().max(500).default(''),
  circuitScope: yup
    .mixed<ConciliationCircuitScope>()
    .oneOf(CIRCUIT_SCOPES, 'Elegí si es de Compras o de Ventas')
    .required('Elegí si es de Compras o de Ventas'),
  isActive: yup.boolean().required(),
  requirements: yup
    .array()
    .of(
      yup.object({
        label: yup.string().trim().required('Nombre del requisito obligatorio').max(80),
        documentType: yup.mixed<ConciliationDocumentType>().oneOf(DOCUMENT_TYPES).required(),
        fiscalDirection: yup.mixed<ConciliationDirection>().oneOf(DIRECTIONS).required(),
        counterparty: yup.mixed<ConciliationCounterparty>().oneOf(COUNTERPARTIES).required(),
        minCount: yup
          .number()
          .typeError('Ingresá un número')
          .integer()
          .min(1, 'Mínimo 1')
          .max(20, 'Máximo 20')
          .required()
      })
    )
    .min(1, 'Agregá al menos un comprobante requerido')
    .max(10, 'Máximo 10 requisitos')
    .required()
})

export const EMPTY_REQUIREMENT: ConciliationRequirement = {
  label: '',
  documentType: 'factura',
  fiscalDirection: 'RECEIVED',
  counterparty: 'ANY',
  minCount: 1
}

/** Atajos para los requisitos más usados, con el nombre ya completo. */
export const REQUIREMENT_PRESETS: Array<{ title: string; requirement: ConciliationRequirement }> = [
  {
    title: 'Factura de proveedor',
    requirement: {
      label: 'Factura de proveedor',
      documentType: 'factura',
      fiscalDirection: 'RECEIVED',
      counterparty: 'NON_CARRIER',
      minCount: 1
    }
  },
  {
    title: 'Factura de transporte',
    requirement: {
      label: 'Factura de transporte',
      documentType: 'factura',
      fiscalDirection: 'RECEIVED',
      counterparty: 'CARRIER',
      minCount: 1
    }
  },
  {
    title: 'Remito',
    requirement: { label: 'Remito', documentType: 'remito', fiscalDirection: 'ANY', counterparty: 'ANY', minCount: 1 }
  },
  {
    title: 'Orden de Compra',
    requirement: {
      label: 'Orden de Compra',
      documentType: 'orden_compra',
      fiscalDirection: 'ANY',
      counterparty: 'ANY',
      minCount: 1
    }
  }
]

export const buildFormDefaults = (template: ConciliationTemplate | null): ConciliationTemplateFormValues => ({
  name: template?.name ?? '',
  description: template?.description ?? '',
  circuitScope: template?.circuitScope ?? 'purchases',
  isActive: template?.isActive ?? true,
  requirements:
    template?.requirements?.map(req => ({
      label: req.label,
      documentType: req.documentType,
      fiscalDirection: req.fiscalDirection,
      counterparty: req.counterparty,
      minCount: req.minCount
    })) ?? []
})
