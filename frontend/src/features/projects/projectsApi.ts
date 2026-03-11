import { api } from '../../store/api'

export const projectsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getProjects: build.query({
      query: (params) => ({ url: '/projects', params }),
      providesTags: ['Projects'],
    }),
    getProject: build.query({
      query: (id) => `/projects/${id}`,
      providesTags: ['Projects'],
    }),
    getProjectLeaderboard: build.query<any, void>({
      query: () => '/projects/leaderboard',
      providesTags: ['Projects'],
    }),
    createProject: build.mutation({
      query: (body) => ({ url: '/projects', method: 'POST', body }),
      invalidatesTags: ['Projects'],
    }),
    updateProject: build.mutation({
      query: ({ id, ...body }) => ({ url: `/projects/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Projects'],
    }),
    deleteProject: build.mutation({
      query: (id) => ({ url: `/projects/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Projects'],
    }),
    upvoteProject: build.mutation({
      query: (id) => ({ url: `/projects/${id}/upvote`, method: 'POST' }),
      invalidatesTags: ['Projects'],
    }),
    claimProject: build.mutation({
      query: (id) => ({ url: `/projects/${id}/claim`, method: 'POST' }),
      invalidatesTags: ['Projects'],
    }),
    reviewProject: build.mutation({
      query: ({ id, ...body }) => ({ url: `/projects/${id}/reviews`, method: 'POST', body }),
      invalidatesTags: ['Projects'],
    }),
    getProjectReviews: build.query({
      query: (id) => `/projects/${id}/reviews`,
      providesTags: ['Projects'],
    }),
  }),
})

export const {
  useGetProjectsQuery,
  useGetProjectQuery,
  useGetProjectLeaderboardQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useUpvoteProjectMutation,
  useClaimProjectMutation,
  useReviewProjectMutation,
  useGetProjectReviewsQuery,
} = projectsApi
