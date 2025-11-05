// src/store/reducers/apiSlice.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem("token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

// Envuelve el baseQuery para manejar 401 globalmente
const baseQueryWithReauth = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error) {
    const status = result.error.status;
    const code = result.error.data?.code;
    const msg = result.error.data?.message;

    if (
      status === 401 &&
      (code === "session_revoked" ||
        msg === "Invalid token" ||
        msg === "No autorizado")
    ) {
      try {
        localStorage.removeItem("token");
      } catch (e) {
        void e; /* noop */
      }
      if (typeof window !== "undefined") {
        const reason =
          code === "session_revoked" ? "session_revoked" : "expired";
        window.location.href = `/?reason=${reason}`;
      }
    }
  }

  return result;
};

export const chatApi = createApi({
  reducerPath: "chatApi",
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    getChatIdByChannel: builder.query({
      query: (channelId) => ({  
        url: `/messages/channel/${channelId}`,
        method: "GET",
      }),
    }),

    getMessages: builder.query({
      query: ({ chatId, page = 1, limit = 10, search = "" }) => ({
        url: `/messages/chat/${chatId}`,
        params: { page, limit, search },
      }),
    }),

    // Enviar un nuevo mensaje
    sendMessage: builder.mutation({
      query: ({ chatId, userId, content, image }) => {
        const formData = new FormData();
        formData.append("chatId", chatId);
        formData.append("userId", userId);
        formData.append("content", content);
        if (image) formData.append("image", image);

        return {
          url: "/messages/",
          method: "POST",
          body: formData,
        };
      },
    }),

    // Enviar un mensaje programado
    sendScheduledMessage: builder.mutation({
      query: ({ chatId, userId, content, scheduledAt, timezone, file }) => {
        const formData = new FormData();
        formData.append("chatId", chatId);
        formData.append("userId", userId);
        formData.append("content", content);
        formData.append("scheduledAt", scheduledAt);
        formData.append("timezone", timezone);
        if (file) formData.append("file", file);

        return {
          url: "/messages/scheduledMessage",
          method: "POST",
          body: formData,
        };
      },
    }),

    // Fijar un mensaje
    pinMessage: builder.mutation({
      query: ({ chatId, messageId }) => ({
        url: "/messages/pinned-message",
        method: "PATCH",
        body: { chatId, messageId },
      }),
    }),

    getChannelUsers: builder.query({
      query: (channelId) => ({
        url: `/usersChannel/channel/${channelId}`,
        method: "GET",
      }),
    }),
  }),
});

export const {
  useGetChatIdByChannelQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useSendScheduledMessageMutation,
  usePinMessageMutation,
  useGetChannelUsersQuery,
} = chatApi;
