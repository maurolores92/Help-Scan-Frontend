import React from 'react'
import ConciliationTemplatesView from 'src/views/apps/conciliation-templates/ConciliationTemplatesView'

const ConciliationsPage = () => <ConciliationTemplatesView />

ConciliationsPage.acl = {
  action: 'read',
  subject: 'conciliation_templates'
}

export default ConciliationsPage
