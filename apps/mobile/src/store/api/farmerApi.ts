import { baseApi } from './baseApi';

export const farmerApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getFarmerProfile: build.query<any, void>({
      query: () => '/farmer/profile',
    }),
  }),
});

export const { useGetFarmerProfileQuery } = farmerApi;
