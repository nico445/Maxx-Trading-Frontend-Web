/* eslint-disable no-unused-vars */
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { connectSocket, getSocket } from "../config/socket";
import { notification } from "antd";

const useSocket = ({ userId, channelId, pinnedMessageId, chatId }) => {
  // Estado para almacenar mensajes por chatId (objeto: { [chatId]: Message[] })
  const [messages, setMessages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // mensajes fijados
  const [pinnedMessage, setPinnedMessage] = useState(null);
  // mensajes programados (solo para mostrar feedback local si llega por socket)
  const [scheduledMessages, setScheduledMessages] = useState([]);

  const BASE_URL = import.meta.env.VITE_API_URL;

  // Obtener los mensajes del chat actual
  const fetchMessages = useCallback(async () => {
    const token = localStorage.getItem("token");
    try {
      if (chatId) {
        const response = await axios.get(
          `${BASE_URL}/messages/chat/${chatId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const activeMessages = response.data.data.messages.filter(
          (message) => message.status !== "deleted" && message.status
        );

        setMessages((prev) => ({
          ...prev,
          [chatId]: activeMessages,
        }));

        setLoading(false);
      }
    } catch (err) {
      setError("Error al obtener mensajes");
      setLoading(false);
    }
  }, [chatId, BASE_URL]);

  useEffect(() => {
    if (!chatId) return;
    fetchMessages();
  }, [chatId, fetchMessages]);

  // Recepción de mensajes nuevos por socket
  const handleReceiveMessage = useCallback((newMessage) => {
    setMessages((prev) => {
      const chatMessages = prev[newMessage.chat.id] || [];
      return {
        ...prev,
        [newMessage.chat.id]: [...chatMessages, newMessage],
      };
    });
  }, []);

  // Traer mensaje fijado
  const fetchPinnedMessages = useCallback(async () => {
    if (!chatId || isNaN(chatId)) return;

    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${BASE_URL}/messages/pinned-message/chat/${chatId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          validateStatus: (status) => status === 200 || status === 404,
        }
      );

      const pinnedMessage =
        response.data?.data?.message?.status !== "deleted"
          ? response.data?.data
          : null;

      setPinnedMessage(pinnedMessage);
    } catch (err) {
      console.error("Error fetching pinned messages:", err);
    }
  }, [chatId, BASE_URL]);

  const pinMessage = async (chatId, messageId) => {
    if (chatId) {
      try {
        const token = localStorage.getItem("token");

        await axios.patch(
          `${BASE_URL}/messages/pinned-message/`,
          { chatId, messageId },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        await fetchPinnedMessages();
      } catch (error) {
        notification.error({
          message: "Error",
          description: error.response?.data?.message || "Error al fijar mensaje",
        });
        console.error("Error pinning message:", error);
      }
    }
  };

  const deletePinnedMessage = (pinnedMessageId) => {
    if (!chatId) return;
    const socket = getSocket();
    socket.emit("deletePinnedMessage", { pinnedMessageId, chatId });
  };

  // Editar mensaje (texto o multimedia)
  const editMessageRequest = async (messageId, data) => {
    const token = localStorage.getItem("token");
    try {
      const isFormData = data instanceof FormData;

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          ...(isFormData ? {} : { "Content-Type": "application/json" }),
        },
      };

      const payload = isFormData ? data : { content: data };

      const response = await axios.patch(
        `${BASE_URL}/messages/message/${messageId}`,
        payload,
        config
      );

      return response.data;
    } catch (error) {
      console.error("Full error response:", error.response);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.statusText ||
        "Failed to update message";

      notification.error({
        message: "Update Error",
        description: errorMessage,
        duration: 5,
      });

      throw error;
    }
  };

  const deleteMessageRequest = async (messageId, chatId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.delete(
        `${BASE_URL}/messages/message/${messageId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          data: { chatId },
        }
      );

      return response.data;
    } catch (error) {
      notification.error({
        message: "Error",
        description: error.response?.data?.message || "Error al eliminar",
      });
      console.error(
        "Error deleting message:",
        error.response?.data?.message || error.message
      );
      throw error;
    }
  };

  // ========================
  //  Mensajes programados
  // ========================
  const sendScheduledMessage = async (messageData) => {
    const token = localStorage.getItem("token");
    try {
      // Asegurar que enviamos FormData correctamente
      let formData;
      if (messageData instanceof FormData) {
        formData = messageData;
      } else {
        formData = new FormData();
        Object.entries(messageData || {}).forEach(([k, v]) => {
          if (v !== undefined && v !== null) formData.append(k, v);
        });
      }

      // Debug opcional
      // const debugFd = [];
      // formData.forEach((v, k) => {
      //   if (v && typeof v === "object" && "name" in v) {
      //     debugFd.push([k, `File(${v.name} | ${v.type} | ${v.size}B)`]);
      //   } else {
      //     debugFd.push([k, String(v)]);
      //   }
      // });
      // console.log("[sendScheduledMessage] ->", debugFd);

      const response = await axios.post(
        `${BASE_URL}/messages/scheduledMessage`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            // IMPORTANTE: NO fijar "Content-Type" aquí; axios agrega el boundary correcto.
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error(
        "Error sending scheduled message:",
        error?.response?.data || error?.message || error
      );
      throw error;
    }
  };

  // Handlers de eventos por socket
  const handleUpdatedMessage = useCallback((updatedMessageData) => {
    const { chat, updatedMessage } = updatedMessageData;

    setMessages((prevMessages) => {
      const chatMessages = prevMessages[chat] || [];

      const updatedMessages = chatMessages.map((msg) =>
        msg.id === updatedMessage.id ? { ...msg, ...updatedMessage } : msg
      );

      return {
        ...prevMessages,
        [chat]: updatedMessages,
      };
    });
  }, []);

  const handleMessageReaction = useCallback((data) => {
    const { messageReaction, type } = data;
    setMessages((prevMessages) => {
      const messageChatId = messageReaction.message.chat.id;
      const chatMessages = prevMessages[messageChatId] || [];

      return {
        ...prevMessages,
        [messageChatId]: chatMessages.map((msg) => {
          if (msg.id === messageReaction.message.id) {
            const updatedMessage = { ...msg };

            if (!updatedMessage.messageReactions) {
              updatedMessage.messageReactions = [];
            }

            if (type === "created") {
              if (
                !updatedMessage.messageReactions.some(
                  (r) =>
                    r.email === messageReaction.email &&
                    r.reaction === messageReaction.reaction
                )
              ) {
                updatedMessage.messageReactions = [
                  ...updatedMessage.messageReactions,
                  {
                    id: messageReaction.id,
                    email: messageReaction.email,
                    reaction: messageReaction.reaction,
                    reactedAt: messageReaction.reactedAt,
                  },
                ];
              }
            } else if (type === "updated") {
              updatedMessage.messageReactions =
                updatedMessage.messageReactions.filter(
                  (r) => r.email !== messageReaction.email
                );

              updatedMessage.messageReactions = [
                ...updatedMessage.messageReactions,
                {
                  id: messageReaction.id,
                  email: messageReaction.email,
                  reaction: messageReaction.reaction,
                  reactedAt: messageReaction.reactedAt,
                },
              ];
            }
            return updatedMessage;
          }
          return msg;
        }),
      };
    });
  }, []);

  const handleMessageReactionDeleted = useCallback((data) => {
    const { messageReactionId } = data;

    setMessages((prevMessages) => {
      return Object.entries(prevMessages).reduce((acc, [cid, msgs]) => {
        const updatedMessages = msgs.map((msg) => {
          if (!msg.messageReactions) return msg;

          const hasReaction = msg.messageReactions.some(
            (r) => r.id === messageReactionId
          );

          if (hasReaction) {
            const updatedReactions = msg.messageReactions.filter(
              (r) => r.id !== messageReactionId
            );

            return {
              ...msg,
              messageReactions:
                updatedReactions.length > 0 ? updatedReactions : null,
            };
          }
          return msg;
        });

        return {
          ...acc,
          [cid]: updatedMessages,
        };
      }, {});
    });
  }, []);

  const handleDeleteMessage = useCallback((deletedMessageData) => {
    const { chat, message } = deletedMessageData;

    setMessages((prevMessages) => {
      const chatMessages = prevMessages[chat] || [];
      const updatedMessages = chatMessages.filter((msg) => msg.id !== message);

      return {
        ...prevMessages,
        [chat]: updatedMessages,
      };
    });

    setPinnedMessage((prevPinned) => {
      if (prevPinned?.message?.id === message) {
        return null;
      }
      return prevPinned;
    });
  }, []);

  useEffect(() => {
    if (chatId && typeof chatId === "number") {
      fetchPinnedMessages();
    }
  }, [chatId, fetchPinnedMessages]);

  // Conexión socket y subscripción de eventos
  useEffect(() => {
    if (!chatId || !channelId) return;
    const socket = connectSocket(userId);

    socket.emit("joinChat", {
      channelId: channelId,
      chatId: chatId,
    });

    socket.on("chatJoined", () => {
      console.log("El usuario se ha unido a la sala");
    });

    socket.on("joinError", (error) => {
      console.error("Error al unirse a la sala:", error);
    });

    socket.on("newMessage", handleReceiveMessage);
    socket.on("newPinnedMessage", () => {
      fetchPinnedMessages();
    });

    socket.on("pinnedMessageDeleted", () => {
      setPinnedMessage(null);
    });

    socket.on("pinnedMessageError", (error) => {
      console.error("Error pinning message:", error);
    });

    socket.on("updatedMessage", handleUpdatedMessage);
    socket.on("deletedMessage", handleDeleteMessage);

    socket.on("messageReaction", (data) => {
      handleMessageReaction(data);
    });

    socket.on("messageReactionDeleted", handleMessageReactionDeleted);

    socket.on("scheduleSuccess", (message) => {
      setScheduledMessages((prev) => [...prev, message]);
    });

    socket.on("leaveChannel", () => {
      console.log(`🚨 Usuario se ha desconectado `);
    });

    socket.on("disconnect", () => {
      console.log("⚠️ El usuario se ha desconectado");
    });

    return () => {
      socket.off("newMessage", handleReceiveMessage);
      socket.off("newPinnedMessage");
      socket.off("pinnedMessageDeleted");
      socket.off("pinnedMessageError");
      socket.off("updatedMessage", handleUpdatedMessage);
      socket.off("deletedMessage", handleDeleteMessage);
      socket.off("messageReaction", handleMessageReaction);
      socket.off("messageReactionDeleted", handleMessageReactionDeleted);
      socket.off("scheduleSuccess");
      socket.off("chatJoined");
      socket.off("joinChat");
      socket.off("joinError");
      socket.off("leaveChannel");
      socket.off("disconnect");
    };
  }, [
    chatId,
    userId,
    handleReceiveMessage,
    channelId,
    fetchPinnedMessages,
    pinnedMessageId,
    handleUpdatedMessage,
    handleDeleteMessage,
    handleMessageReaction,
    handleMessageReactionDeleted,
  ]);

  return {
    messages: messages[chatId] || [],
    pinMessage,
    pinnedMessage,
    deletePinnedMessage,
    loading,
    error,
    chatId,
    editMessage: editMessageRequest,
    deleteMessage: deleteMessageRequest,
    sendScheduledMessage,
  };
};

export default useSocket;
