import { api } from '../../store/api'

export const agentsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAgents: build.query({
      query: (params) => ({ url: '/agents', params }),
      providesTags: ['Agents'],
    }),
    getFeaturedAgents: build.query<any, void>({
      query: () => '/agents/featured',
      providesTags: ['Agents'],
    }),
    getTrendingAgents: build.query<any, void>({
      query: () => '/agents/trending',
      providesTags: ['Agents'],
    }),
    getAgent: build.query({
      query: (id) => `/agents/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Agent', id }],
    }),
    createAgent: build.mutation({
      query: (body) => ({ url: '/agents', method: 'POST', body }),
      invalidatesTags: ['Agents'],
    }),
    updateAgent: build.mutation({
      query: ({ id, ...body }) => ({ url: `/agents/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Agent', id }, 'Agents'],
    }),
    deleteAgent: build.mutation({
      query: (id) => ({ url: `/agents/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Agents'],
    }),
    runAgent: build.mutation({
      query: ({ id, ...body }) => ({ url: `/agents/${id}/run`, method: 'POST', body }),
    }),
    getAgentMetrics: build.query({
      query: (id) => `/agents/${id}/metrics`,
    }),
  }),
})

export const {
  useGetAgentsQuery,
  useGetFeaturedAgentsQuery,
  useGetTrendingAgentsQuery,
  useGetAgentQuery,
  useCreateAgentMutation,
  useUpdateAgentMutation,
  useDeleteAgentMutation,
  useRunAgentMutation,
  useGetAgentMetricsQuery,
} = agentsApi
