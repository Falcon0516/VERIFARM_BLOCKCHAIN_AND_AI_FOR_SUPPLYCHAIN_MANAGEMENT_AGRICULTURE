import { baseApi } from './baseApi';

export const harvestApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getHarvests: build.query<any, void>({
      query: () => '/harvest/list',
    }),
    getHarvestByToken: build.query<any, string>({
      query: (tokenId) => `/harvest/${tokenId}`,
    }),
    verifyHarvest: build.mutation<any, { tokenId: string; weighedQty: number }>({
      query: (body) => ({
        url: '/harvest/verify',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const { useGetHarvestsQuery, useGetHarvestByTokenQuery, useVerifyHarvestMutation } = harvestApi;
