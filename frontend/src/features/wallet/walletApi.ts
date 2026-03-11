import { api } from '@/store/api'

export const walletApi = api.injectEndpoints({
  endpoints: (build) => ({
    getBalance: build.query<any, void>({
      query: () => '/wallet/balance',
      providesTags: ['User'],
    }),
    getCreditPacks: build.query<any, void>({
      query: () => '/wallet/packs',
    }),
    purchaseCredits: build.mutation({
      query: (body) => ({ url: '/wallet/purchase', method: 'POST', body }),
      invalidatesTags: ['User'],
    }),
    getTransactions: build.query<any, void>({
      query: () => '/wallet/transactions',
    }),
    getWishlist: build.query<any, void>({
      query: () => '/users/me/wishlist',
      providesTags: ['Agent'],
    }),
    addToWishlist: build.mutation({
      query: (agentId) => ({ url: `/users/me/wishlist/${agentId}`, method: 'POST' }),
      invalidatesTags: ['Agent'],
    }),
    removeFromWishlist: build.mutation({
      query: (agentId) => ({ url: `/users/me/wishlist/${agentId}`, method: 'DELETE' }),
      invalidatesTags: ['Agent'],
    }),
  }),
})

export const {
  useGetBalanceQuery,
  useGetCreditPacksQuery,
  usePurchaseCreditsMutation,
  useGetTransactionsQuery,
  useGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
} = walletApi
