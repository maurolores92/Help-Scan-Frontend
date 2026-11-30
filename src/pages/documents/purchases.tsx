import DocumentsListView from 'src/views/apps/documents/DocumentsListView'
import { DOCUMENT_DIRECTION_VIEWS } from 'src/views/apps/documents/documentDirectionViews'

const PurchaseDocumentsPage = () => <DocumentsListView view={DOCUMENT_DIRECTION_VIEWS.purchases} />

PurchaseDocumentsPage.acl = {
  action: 'read',
  subject: 'documents'
}

export default PurchaseDocumentsPage
