import DocumentsListView from 'src/views/apps/documents/DocumentsListView'
import { DOCUMENT_DIRECTION_VIEWS } from 'src/views/apps/documents/documentDirectionViews'

const UnclassifiedDocumentsPage = () => <DocumentsListView view={DOCUMENT_DIRECTION_VIEWS.unclassified} />

UnclassifiedDocumentsPage.acl = {
  action: 'read',
  subject: 'documents'
}

export default UnclassifiedDocumentsPage
