import { baseApi } from './baseApi';

export const pricingApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPriceBenchmark: build.query<any, { crop: string; district: string }>({
      query: ({ crop, district }) => `/pricing/benchmark?crop=${crop}&district=${district}`,
    }),
  }),
});

export const { useGetPriceBenchmarkQuery } = pricingApi;
