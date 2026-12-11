import { ConciliationGroupItem, ConciliationRequirementLeg } from 'src/store/apps/documents'

export interface ConciliationLegColumn {
  key: string
  label: string
}

/** Columnas del circuito clásico OC + Remito + Factura (equivalen a la "Conciliación de Compra" precargada). */
export const DEFAULT_CONCILIATION_LEG_COLUMNS: ConciliationLegColumn[] = [
  { key: 'r1', label: 'Nº de Orden' },
  { key: 'r2', label: 'Nº de Remito' },
  { key: 'r3', label: 'Nº de Factura' }
]

/** Legajos por requisito; si el backend no los envía, se arman desde las patas clásicas. */
export const resolveRequirementLegs = (group: ConciliationGroupItem): ConciliationRequirementLeg[] =>
  group.requirementLegs ?? [
    { key: 'r1', label: 'Orden de Compra', documents: group.legs.orders },
    { key: 'r2', label: 'Remito', documents: group.legs.deliveries },
    { key: 'r3', label: 'Factura', documents: group.legs.invoices }
  ]
