// ** Type import
import { VerticalNavItemsType } from 'src/@core/layouts/types'

const navigation = (): VerticalNavItemsType => {
  return [
    // ==========================================
    // 1. GENERAL / PRINCIPAL
    // ==========================================
    {
      title: 'Dashboard',
      icon: 'tabler:layout-dashboard',
      path: '/dashboards',
      action: 'read',
      subject: 'dashboard'
    },

    // ==========================================
    // 2. GESTIÓN DOCUMENTAL (EXCLUSIVO COMPAÑÍAS)
    // ==========================================
    {
      sectionTitle: 'GESTIÓN DOCUMENTAL',
      action: 'read',
      subject: 'documents'
    },
    {
      title: 'Documentos PDF',
      icon: 'tabler:file-text',
      path: '/documents',
      action: 'read',
      subject: 'documents'
    },
    {
      title: 'Compras (Recibidos)',
      icon: 'tabler:shopping-cart',
      path: '/documents/purchases',
      action: 'read',
      subject: 'documents'
    },
    {
      title: 'Ventas (Emitidos)',
      icon: 'tabler:receipt',
      path: '/documents/sales',
      action: 'read',
      subject: 'documents'
    },
    {
      title: 'Sin Clasificar',
      icon: 'tabler:help-hexagon',
      path: '/documents/unclassified',
      action: 'read',
      subject: 'documents'
    },

    // ==========================================
    // 3. CLIENTES Y PROVEEDORES (EXCLUSIVO COMPAÑÍAS)
    // ==========================================
    {
      sectionTitle: 'CLIENTES Y PROVEEDORES',
      action: 'read',
      subject: 'clients'
    },
    {
      title: 'Clientes',
      icon: 'tabler:address-book',
      path: '/clients',
      action: 'read',
      subject: 'clients'
    },
    {
      title: 'Proveedores',
      icon: 'tabler:building-store',
      path: '/suppliers',
      action: 'read',
      subject: 'clients'
    },

    // ==========================================
    // 4. CANALES DE INGRESO (EXCLUSIVO COMPAÑÍAS)
    // ==========================================
    {
      sectionTitle: 'CANALES DE INGRESO',
      action: 'read',
      subject: 'channels_section'
    },
    {
      title: 'Impresoras HP y FTP',
      icon: 'tabler:printer',
      path: '/printers-ftp',
      action: 'read',
      subject: 'ftp_devices'
    },
    {
      title: 'Correos Recibidos',
      icon: 'tabler:mail-opened',
      path: '/emails',
      action: 'read',
      subject: 'email_inbox'
    },
    {
      title: 'Mensajes WhatsApp',
      icon: 'tabler:brand-whatsapp',
      path: '/whatsapp',
      action: 'read',
      subject: 'whatsapp_inbox'
    },
    {
      title: 'Mensajes Telegram',
      icon: 'tabler:brand-telegram',
      path: '/telegram',
      action: 'read',
      subject: 'telegram_inbox'
    },

    // ==========================================
    // 5. PLATAFORMA (EXCLUSIVO SUPER ADMIN)
    // ==========================================
    {
      sectionTitle: 'PLATAFORMA',
      action: 'manage',
      subject: 'companies'
    },
    {
      title: 'Compañías',
      icon: 'tabler:building-community',
      path: '/companies',
      action: 'manage',
      subject: 'companies'
    },
    {
      title: 'Demos',
      icon: 'tabler:presentation-analytics',
      path: '/demos',
      action: 'manage',
      subject: 'demos'
    },
    {
      title: 'Planes y Cupos',
      icon: 'tabler:award',
      path: '/plans',
      action: 'manage',
      subject: 'plans'
    },
    {
      title: 'Permisos Globales',
      icon: 'tabler:lock',
      path: '/permissions',
      action: 'manage',
      subject: 'permissions'
    },
    {
      title: 'Notificaciones',
      icon: 'tabler:bell',
      path: '/notifications',
      action: 'manage',
      subject: 'notifications'
    },
    {
      title: 'Seguridad y Monitoreo',
      icon: 'tabler:shield-check',
      path: '/security',
      action: 'manage',
      subject: 'security'
    },

    // ==========================================
    // 6. ADMINISTRACIÓN DE COMPAÑÍA & AUDITORÍA
    // ==========================================
    {
      sectionTitle: 'ADMINISTRACIÓN',
      action: 'read',
      subject: 'admin_section'
    },
    {
      title: 'Usuarios',
      icon: 'tabler:users',
      path: '/user',
      action: 'read',
      subject: 'users'
    },
    {
      title: 'Roles',
      icon: 'tabler:shield-lock',
      path: '/roles',
      action: 'read',
      subject: 'roles'
    },
    {
      title: 'Datos de la Empresa',
      icon: 'tabler:building',
      path: '/company-profile',
      action: 'read',
      subject: 'company_profile'
    },
    {
      title: 'Conciliaciones',
      icon: 'tabler:git-merge',
      path: '/conciliations',
      action: 'read',
      subject: 'conciliation_templates'
    },
    {
      title: 'Auditoría',
      icon: 'tabler:clipboard-list',
      path: '/audit',
      action: 'read',
      subject: 'audits'
    },

    {
      title: 'Configuración de Canales',
      icon: 'tabler:plug-connected',
      path: '/channels',
      action: 'read',
      subject: 'channels'
    },
  ]
}

export default navigation
