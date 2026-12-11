import * as yup from 'yup'
import { ClientFormPayload, ClientItem } from 'src/types/apps/clientTypes'
import { CounterpartyRole } from '../counterpartyRoles'

const optionalText = (max: number) => yup.string().trim().max(max, `Máximo ${max} caracteres`).default('')

export const clientFormSchema = yup.object({
  name: yup.string().trim().required('Ingresá la razón social o el nombre').max(200, 'Máximo 200 caracteres'),
  tradeName: optionalText(200),
  erpCode: optionalText(60),
  taxIdType: optionalText(20),
  taxId: optionalText(20).test(
    'tax-id-digits',
    'El CUIT / CUIL debe tener entre 7 y 15 dígitos (ej: 20-30405060-7)',
    value => {
      const digits = (value || '').replace(/\D+/g, '')

      return !value || (digits.length >= 7 && digits.length <= 15)
    }
  ),
  taxCondition: optionalText(60),
  iibbCondition: optionalText(60),
  iibbNumber: optionalText(40),
  address: optionalText(200),
  city: optionalText(100),
  province: optionalText(60),
  postalCode: optionalText(20),
  country: optionalText(60),
  contactName: optionalText(120),
  email: optionalText(150).email('Ingresá un correo válido, por ejemplo administracion@empresa.com.ar'),
  phone: optionalText(40),
  secondaryPhone: optionalText(40),
  paymentTerms: optionalText(80),
  cbu: optionalText(60),
  notes: optionalText(1000),
  isActive: yup.boolean().required(),
  roles: yup
    .object({
      isCustomer: yup.boolean().required(),
      isSupplier: yup.boolean().required(),
      isCarrier: yup.boolean().required()
    })
    .test('at-least-one-role', 'Marcá si es cliente, proveedor o ambos', roles =>
      Boolean(roles?.isCustomer || roles?.isSupplier)
    )
    .required()
})

export type ClientFormValues = yup.InferType<typeof clientFormSchema>

type OptionalTextField = Exclude<keyof ClientFormValues, 'name' | 'isActive' | 'roles'>

const OPTIONAL_TEXT_FIELDS: OptionalTextField[] = [
  'tradeName',
  'erpCode',
  'taxIdType',
  'taxId',
  'taxCondition',
  'iibbCondition',
  'iibbNumber',
  'address',
  'city',
  'province',
  'postalCode',
  'country',
  'contactName',
  'email',
  'phone',
  'secondaryPhone',
  'paymentTerms',
  'cbu',
  'notes'
]

/** Valores iniciales: los del cliente a editar, o vacíos con el rol de la pantalla (cliente / proveedor). */
export const buildClientFormDefaults = (client: ClientItem | null, defaultRole: CounterpartyRole): ClientFormValues => {
  const texts = Object.fromEntries(
    OPTIONAL_TEXT_FIELDS.map(field => [field, ((client as Record<string, unknown> | null)?.[field] as string) || ''])
  ) as Record<OptionalTextField, string>

  return {
    name: client?.name || '',
    ...texts,
    isActive: client ? client.isActive !== false : true,
    roles: client
      ? { isCustomer: client.isCustomer !== false, isSupplier: Boolean(client.isSupplier), isCarrier: Boolean(client.isCarrier) }
      : { isCustomer: defaultRole === 'customer', isSupplier: defaultRole === 'supplier', isCarrier: false }
  }
}

/** Datos a enviar: textos sin espacios sobrantes y `null` en los opcionales vacíos. */
export const toClientPayload = (values: ClientFormValues): ClientFormPayload => {
  const texts = Object.fromEntries(
    OPTIONAL_TEXT_FIELDS.map(field => [field, (values[field] || '').trim() || null])
  ) as Record<OptionalTextField, string | null>

  return { name: values.name.trim(), ...texts, isActive: values.isActive, ...values.roles }
}
