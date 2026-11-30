import CompanyProfileView from 'src/views/apps/company-profile/CompanyProfileView'

const CompanyProfilePage = () => {
  return <CompanyProfileView />
}

CompanyProfilePage.acl = {
  action: 'read',
  subject: 'company_profile'
}

export default CompanyProfilePage
