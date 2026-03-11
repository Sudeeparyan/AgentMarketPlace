import { api } from '../../store/api'

export const communityApi = api.injectEndpoints({
  endpoints: (build) => ({
    getDiscussions: build.query({
      query: (params) => ({ url: '/discussions', params }),
      providesTags: ['Discussions'],
    }),
    getDiscussion: build.query({
      query: (id) => `/discussions/${id}`,
      providesTags: ['Discussions'],
    }),
    createDiscussion: build.mutation({
      query: (body) => ({ url: '/discussions', method: 'POST', body }),
      invalidatesTags: ['Discussions'],
    }),
    addReply: build.mutation({
      query: ({ id, ...body }) => ({ url: `/discussions/${id}/replies`, method: 'POST', body }),
      invalidatesTags: ['Discussions'],
    }),
    getLeaderboard: build.query<any, void>({
      query: () => '/leaderboard',
      providesTags: ['Leaderboard'],
    }),
    getChallenges: build.query<any, void>({
      query: () => '/challenges',
    }),
    getChallenge: build.query({
      query: (id) => `/challenges/${id}`,
    }),
    getCategories: build.query<any, void>({
      query: () => '/categories',
    }),
    getCategory: build.query({
      query: (id) => `/categories/${id}`,
    }),
    getModels: build.query<any, void>({
      query: () => '/models',
    }),
    getModel: build.query({
      query: (slug) => `/models/${slug}`,
    }),
    getUserProfile: build.query({
      query: (username) => `/users/${username}`,
    }),
    getUserAgents: build.query({
      query: (username) => `/users/${username}/agents`,
      providesTags: ['Agent'],
    }),
    getReviews: build.query({
      query: (agentId) => `/reviews/agent/${agentId}`,
      providesTags: ['Reviews'],
    }),
    createReview: build.mutation({
      query: ({ agentId, ...body }) => ({ url: `/reviews/agent/${agentId}`, method: 'POST', body }),
      invalidatesTags: ['Reviews', 'Agent'],
    }),
    toggleHelpful: build.mutation({
      query: (reviewId) => ({ url: `/reviews/${reviewId}/helpful`, method: 'PATCH' }),
      invalidatesTags: ['Reviews'],
    }),
    getNotifications: build.query<any, void>({
      query: () => '/notifications',
      providesTags: ['Notifications'],
    }),
    markRead: build.mutation({
      query: (id) => ({ url: `/notifications/${id}/read`, method: 'PATCH' }),
      invalidatesTags: ['Notifications'],
    }),
    markAllRead: build.mutation<any, void>({
      query: () => ({ url: '/notifications/read-all', method: 'PATCH' }),
      invalidatesTags: ['Notifications'],
    }),
    search: build.query({
      query: (params) => ({ url: '/search', params }),
    }),
  }),
})

export const {
  useGetDiscussionsQuery,
  useGetDiscussionQuery,
  useCreateDiscussionMutation,
  useAddReplyMutation,
  useGetLeaderboardQuery,
  useGetChallengesQuery,
  useGetChallengeQuery,
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useGetModelsQuery,
  useGetModelQuery,
  useGetUserProfileQuery,
  useGetUserAgentsQuery,
  useGetReviewsQuery,
  useCreateReviewMutation,
  useToggleHelpfulMutation,
  useGetNotificationsQuery,
  useMarkReadMutation,
  useMarkAllReadMutation,
  useSearchQuery,
} = communityApi
