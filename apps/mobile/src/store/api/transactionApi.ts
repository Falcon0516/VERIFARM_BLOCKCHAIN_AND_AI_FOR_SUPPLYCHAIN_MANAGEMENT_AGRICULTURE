import { baseApi } from './baseApi';

export const transactionApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTransactions: build.query<any, void>({
      query: () => '/transaction/list',
    }),
    initiateTransaction: build.mutation<any, { tokenId: string; price: number; commission: number; paymentMode: string; ref?: string }>({
      query: (body) => ({
        url: '/transaction/initiate',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const { useGetTransactionsQuery, useInitiateTransactionMutation } = transactionApi;
