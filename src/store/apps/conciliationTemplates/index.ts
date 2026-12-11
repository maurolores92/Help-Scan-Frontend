import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import apiConnector from 'src/services/api.service'
import { ConciliationTemplate, ConciliationTemplatePayload } from 'src/types/apps/conciliationTemplateTypes'

export interface ConciliationTemplatesState {
  templates: ConciliationTemplate[]
  loading: boolean
  submitting: boolean
}

const initialState: ConciliationTemplatesState = {
  templates: [],
  loading: false,
  submitting: false
}

export const fetchConciliationTemplates = createAsyncThunk('conciliationTemplates/fetchAll', async () => {
  return (await apiConnector.get<ConciliationTemplate[]>('/conciliation-templates')) ?? []
})

export const createConciliationTemplate = createAsyncThunk(
  'conciliationTemplates/create',
  async (payload: ConciliationTemplatePayload) =>
    (await apiConnector.post('/conciliation-templates', payload)) as ConciliationTemplate
)

export const updateConciliationTemplate = createAsyncThunk(
  'conciliationTemplates/update',
  async ({ id, data }: { id: number; data: Partial<ConciliationTemplatePayload> }) =>
    (await apiConnector.patch(`/conciliation-templates/${id}`, data)) as ConciliationTemplate
)

export const deleteConciliationTemplate = createAsyncThunk('conciliationTemplates/delete', async (id: number) => {
  await apiConnector.remove(`/conciliation-templates/${id}`)

  return id
})

const sortTemplates = (templates: ConciliationTemplate[]) =>
  [...templates].sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.name.localeCompare(b.name))

const conciliationTemplatesSlice = createSlice({
  name: 'conciliationTemplates',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchConciliationTemplates.pending, state => {
        state.loading = true
      })
      .addCase(fetchConciliationTemplates.fulfilled, (state, action) => {
        state.loading = false
        state.templates = Array.isArray(action.payload) ? action.payload : []
      })
      .addCase(fetchConciliationTemplates.rejected, state => {
        state.loading = false
      })
      .addCase(createConciliationTemplate.fulfilled, (state, action) => {
        state.templates = sortTemplates([...state.templates, action.payload])
      })
      .addCase(updateConciliationTemplate.fulfilled, (state, action) => {
        state.templates = sortTemplates(state.templates.map(t => (t.id === action.payload.id ? action.payload : t)))
      })
      .addCase(deleteConciliationTemplate.fulfilled, (state, action) => {
        state.templates = state.templates.filter(t => t.id !== action.payload)
      })
      .addMatcher(
        action =>
          /^conciliationTemplates\/(create|update|delete)\/pending$/.test(action.type),
        state => {
          state.submitting = true
        }
      )
      .addMatcher(
        action => /^conciliationTemplates\/(create|update|delete)\/(fulfilled|rejected)$/.test(action.type),
        state => {
          state.submitting = false
        }
      )
  }
})

export default conciliationTemplatesSlice.reducer
