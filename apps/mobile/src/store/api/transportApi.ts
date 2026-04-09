import { baseApi } from './baseApi';

export const transportApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    pickup: build.mutation<any, { tokenId: string; vehicleNumber: string; bagCount: number; destination: string; gps: any }>({
      query: (body) => ({
        url: '/transport/pickup',
        method: 'POST',
        body,
      }),
    }),
    deliver: build.mutation<any, { tokenId: string; bagCount: number; gps: any }>({
      query: (body) => ({
        url: '/transport/deliver',
        method: 'POST',
        body,
      }),
    }),
    uploadVehiclePhoto: build.mutation<any, FormData>({
      query: (body) => ({
        url: '/transport/vehicle-photo',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const { usePickupMutation, useDeliverMutation, useUploadVehiclePhotoMutation } = transportApi;
