import DocumentsListView from 'src/views/apps/documents/DocumentsListView'
import { DOCUMENT_DIRECTION_VIEWS } from 'src/views/apps/documents/documentDirectionViews'

const SalesDocumentsPage = () => <DocumentsListView view={DOCUMENT_DIRECTION_VIEWS.sales} />

SalesDocumentsPage.acl = {
  action: 'read',
  subject: 'documents'
}

export default SalesDocumentsPage
