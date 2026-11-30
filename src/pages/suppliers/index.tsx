import ClientsListView from 'src/views/apps/clients/ClientsListView'

const SuppliersPage = () => <ClientsListView role='supplier' />

SuppliersPage.acl = {
  action: 'read',
  subject: 'clients'
}

export default SuppliersPage
