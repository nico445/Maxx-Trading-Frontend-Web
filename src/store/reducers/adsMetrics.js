import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const adsMetricsApi = createApi({
  reducerPath: "adsMetricsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("token");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getClicksByAdId: builder.query({
      query: (id) => `ads/ad-metrics/${id}`,
    }),
  }),
});

export const { useGetClicksByAdIdQuery } = adsMetricsApi;
