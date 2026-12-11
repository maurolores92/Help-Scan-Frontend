import { DocumentItem } from 'src/store/apps/documents'

/**
 * Versión al día del documento abierto en un modal: si el listado trae cambios de estado o de
 * procesamiento (ej. terminó el OCR), se combinan con lo que el modal ya tenía.
 */
export const mergeWithListVersion = (doc: DocumentItem | null, list: DocumentItem[]): DocumentItem | null => {
  if (!doc) return null
  const listed = list.find(item => item.id === doc.id)
  if (!listed) return doc
  const changed =
    listed.status !== doc.status || listed.processedAt !== doc.processedAt || listed.updatedAt !== doc.updatedAt

  return changed ? { ...doc, ...listed } : doc
}
