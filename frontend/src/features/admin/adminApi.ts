import { api } from '@/store/api'

export const adminApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAdminStats: builder.query<any, void>({
      query: () => '/admin/stats',
    }),
    getAdminUsers: builder.query<any[], void>({
      query: () => '/admin/users',
      providesTags: ['User'],
    }),
    banUser: builder.mutation<any, { userId: string; banned: boolean }>({
      query: ({ userId, banned }) => ({
        url: `/admin/users/${userId}/ban`,
        method: 'PATCH',
        body: { is_banned: banned },
      }),
      invalidatesTags: ['User'],
    }),
    changeUserRole: builder.mutation<any, { userId: string; role: string }>({
      query: ({ userId, role }) => ({
        url: `/admin/users/${userId}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: ['User'],
    }),
    verifyAgent: builder.mutation<any, { agentId: string; verified: boolean }>({
      query: ({ agentId, verified }) => ({
        url: `/admin/agents/${agentId}/verify`,
        method: 'PATCH',
        body: { is_verified: verified },
      }),
      invalidatesTags: ['Agent'],
    }),
    featureAgent: builder.mutation<any, { agentId: string; featured: boolean }>({
      query: ({ agentId, featured }) => ({
        url: `/admin/agents/${agentId}/feature`,
        method: 'PATCH',
        body: { is_featured: featured },
      }),
      invalidatesTags: ['Agent'],
    }),
  }),
})

export const {
  useGetAdminStatsQuery,
  useGetAdminUsersQuery,
  useBanUserMutation,
  useChangeUserRoleMutation,
  useVerifyAgentMutation,
  useFeatureAgentMutation,
} = adminApi
