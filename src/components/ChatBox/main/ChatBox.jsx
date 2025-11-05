/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from "react";
import {
  Avatar,
  Space,
  Dropdown,
  Card,
  Button,
  notification,
  Spin,
  Drawer,
} from "antd";
import { MoreOutlined } from "@ant-design/icons";
import MessageCard from "../helpers/MessageCard/MessageCard.jsx";
import InputEditor from "../helpers/InputEditor/InputEditor.jsx";
import PinnedMessage from "../../PinnedMessage/PinnedMessage.jsx";
import "./ChatBox.css";
import ArrowLeft from "../../../assets/svg/Arrow.svg";
import HistoryChatBox from "../../HistoryChatBox/HistoryChatBox.jsx";
import EditChatForm from "../EditChat/EditChatForm.jsx";
import { jwtDecode } from "jwt-decode";
import useSocket from "../../../Hooks/useSocket.js";
import {
  useSendMessageMutation,
  useGetChannelUsersQuery,
} from "../../../store/reducers/apiSlice.js";
import axios from "axios";
import { API_ROUTES } from "../../../config/apiEndpoints.js";

const ChatBox = ({
  channel,
  setIsHistory,
  isHistory,
  handleUpdateChat,
  handleDeleteChannel,
  userId,
  chatId,
  onCloseDrawer,
  isMobile,
  isDesktop,
  isTablet,
}) => {
  const chatContainerRef = useRef(null);
  const [isEditing, setIsEditing] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [historyDrawerVisible, setHistoryDrawerVisible] = useState(false);
  const [chatDrafts, setChatDrafts] = useState({});
  const [channelStatus, setChannelStatus] = useState(
    channel?.status || "active"
  );

  useEffect(() => {
    setChannelStatus(channel?.status || "active");
  }, [channel]);

  //scroll a mensaje fijado
  const messageRefs = useRef({});
  const [highlightedMessageId, setHighlightedMessageId] = useState(null);
  const scrollTimeoutRef = useRef(null);

  const scrollToMessage = (messageId) => {
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      const messageElement = messageRefs.current[messageId];
      if (messageElement) {
        messageElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        setHighlightedMessageId(messageId);
        setTimeout(() => setHighlightedMessageId(null), 2000);
      }
    }, 100);
  };

  const handlePinnedMessageClick = () => {
    if (pinnedMessage?.message?.id) {
      scrollToMessage(pinnedMessage.message.id);
    }
  };

  // Limpiamos el timeout al desmontar
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  const channelId = channel.id;

  const {
    error,
    messages,
    pinnedMessage,
    pinMessage,
    deletePinnedMessage,
    deleteMessage,
    editMessage,
    sendScheduledMessage,
    loading,
  } = useSocket({
    chatId,
    userId,
    channelId,
  });

  const [sendMessage] = useSendMessageMutation();

  const { data: channelUsers = [], isLoading: isLoadingUsers } =
    useGetChannelUsersQuery(channel?.id, { skip: !channel?.id });

  const channelUsersData = channelUsers?.data || [];

  const isCollaborator = channelUsersData.some(
    (user) => user.user_id === userId
  );

  const canSendMessages =
    userRole === "Admin" ||
    userRole === "Superadmin" ||
    (userRole === "Publisher" && isCollaborator);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      const decodedToken = jwtDecode(token);

      setUserRole(decodedToken.role);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!channel) return <div>Loading chat...</div>;

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  };

  const groupMessagesByDate = (messages) => {
    const currentYear = new Date().getFullYear();

    const grouped = messages.reduce((acc, message) => {
      const timestamp = new Date(message.timestamp);
      const day = timestamp.getDate();
      const month = timestamp.toLocaleString("default", { month: "long" });
      const year = timestamp.getFullYear();

      const formattedDate =
        year === currentYear ? `${day} ${month}` : `${day} ${month} ${year}`;

      if (!acc[formattedDate]) {
        acc[formattedDate] = { messages: [], timestamp: timestamp.getTime() };
      }
      acc[formattedDate].messages.push(message);
      return acc;
    }, {});

    return Object.keys(grouped)
      .map((date) => ({
        date,
        messages: grouped[date].messages,
        timestamp: grouped[date].timestamp,
      }))
      .sort((a, b) => a.timestamp - b.timestamp);
  };

  const handleSendMessage = async (messageText, mediaContent) => {
    // const tempElement = document.createElement("div");
    // tempElement.innerHTML = messageText;
    // const plainText = tempElement.textContent || tempElement.innerText || "";

    if (
      // (!plainText || plainText.trim() === "") &&
      // (!mediaContent || mediaContent.length === 0)
      (!messageText || messageText.trim() === "<p></p>") &&
      (!mediaContent || mediaContent.length === 0)
    ) {
      notification.warning({
        message: "Empty message",
        description: "You cannot send an empty message.",
      });
      return;
    }

    const payload = {
      chatId: chatId,
      userId: userId,
      content: messageText,
      image: mediaContent.length > 0 ? mediaContent[0].originFileObj : null,
    };

    setIsSending(true);
    try {
      const response = await sendMessage(payload).unwrap();

      notification.success({
        message: "Message sent",
        description: "Your message has been sent successfully.",
      });
    } catch (error) {
      console.error("Error sending message:", error);
      notification.error({
        message: "Error",
        description: error.data.message,
      });
    } finally {
      setIsSending(false);
    }
  };

  if (!messages) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "200px",
        }}
      >
        <Spin size="large" style={{ color: "#19541f" }} />
      </div>
    );
  }

  const groupedMessages =
    messages.length > 0 ? groupMessagesByDate(messages) : [];

const handleMenuClick = ({ key }) => {
  if (key === "History") {
    setHistoryDrawerVisible(true);
  } else if (key === "Edit") {
    setIsEditing(true);
    setIsHistory(false);
  } else if (key === "Archive") {
    handleToggleArchive();
  }
  // else if (key === "Delete") {
  //   handleDeleteChannel(channel.id); // <-- dejar comentado por si quieren volver a habilitar eliminar
  // }
};

  const handleToggleArchive = async () => {
  const token = localStorage.getItem("token");
  const archiving = channelStatus === "active";
  try {
    // Llamada al backend: PATCH /channel/:id/archive
    await axios.patch(
      `${API_ROUTES.ARCHIVE_CHANNEL_URL}/${channel.id}/archive`,
      null,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const newStatus = archiving ? "archived" : "active";
    setChannelStatus(newStatus);

    notification.success({
      message: archiving ? "Archived channel" : "Channel unarchived",
    });

    // Actualizar al padre (ChatList) para que actualice el cache de react-query
    if (handleUpdateChat) {
      handleUpdateChat(channel.id, { status: newStatus });
    }

    // Opcional: si quieres cerrar el Drawer cuando archivas y no estás mostrando archivados,
    // puedes llamar a onCloseDrawer() aquí (o manejarlo en ChatList).
    // if (newStatus === "archived" && !showArchived) onCloseDrawer?.();
  } catch (err) {
    console.error(err);
    notification.error({
      message: "Error",
      description: "No se pudo actualizar el estado del canal.",
    });
  }
};


  const handleUpdateChatData = (updatedData) => {
    handleUpdateChat(channel.id, updatedData);
  };

  const headerDropdownItems = [
  { label: "History", key: "History" },
  ...(userRole === "Admin" || userRole === "Superadmin"
    ? [
        { label: "Edit", key: "Edit" },
        {
          label: channelStatus === "active" ? "Archive" : "Unarchive",
          key: "Archive",
          className: "menu-item-archive",
        },
        // {
        //   label: "Delete",
        //   key: "Delete",
        //   danger: true,
        //   className: "menu-item-delete",
        // }, // mantener comentado para preservarlo
      ]
    : []),
];

  return (
    <div className="chatbox__main-container">
      {/* Encabezado del chat */}
      <div className="chatbox__header">
        {isHistory || isEditing ? (
          <Button
            className="back-button"
            type="text"
            onClick={() => {
              setIsHistory(false);
              setIsEditing(false);
            }}
          >
            <img src={ArrowLeft} alt="" />
          </Button>
        ) : null}
        <Avatar size={64} src={channel.image.url} />
        <div style={{ flexDirection: "column", marginLeft: "14px" }}>
          <div className="chatbox__header__name">{channel.name}</div>
          <div className="chatbox__header__id"> ID: {channel.id}</div>
        </div>
        <div style={{ flexGrow: "2" }}></div>
        <div>
          <Dropdown
            menu={{
              items: headerDropdownItems,
              onClick: handleMenuClick,
            }}
            trigger={["click"]}
          >
            <a onClick={(e) => e.preventDefault()}>
              <Space>
                <MoreOutlined
                  style={{
                    color: "#555",
                    fontSize: "20px",
                    padding: "8px",
                    borderRadius: "50%",
                    transition: "background-color 0.3s",
                  }}
                />
              </Space>
            </a>
          </Dropdown>
        </div>
      </div>

      <Drawer
        title={`Message History - ${channel.name}`}
        placement="right"
        width={isMobile ? "100%" : "50%"}
        closable={true}
        onClose={() => setHistoryDrawerVisible(false)}
        open={historyDrawerVisible}
        destroyOnClose={true}
        className="history-drawer"
        zIndex={1001}
      >
        <HistoryChatBox chat={channel} chatId={chatId} />
      </Drawer>

      {/* Contenido principal del chat */}
      <div className="chatbox__content-wrapper">
        {isEditing ? (
          <EditChatForm
            open={isEditing}
            setOpen={setIsEditing}
            containerId="chatbox-container"
            chatData={channel}
            onUpdateGroup={handleUpdateChatData}
          />
        ) : (
          <>
            {/* Mensaje fijado */}
            <PinnedMessage
              pinnedMessage={pinnedMessage}
              onDeletePinnedMessage={deletePinnedMessage}
              onClick={handlePinnedMessageClick}
              isCollaborator={isCollaborator}
              userId={userId}
              userRole={userRole}
            />

            {/* Contenedor de mensajes */}
            <div className="chatbox__chat-container" ref={chatContainerRef}>
              {loading ? (
                <div style={{ textAlign: "center", marginTop: "20px" }}>
                  <Spin size="large" style={{ color: "#19541f" }} />
                </div>
              ) : groupedMessages.length === 0 ? (
                <Card className="chatbox__empty-chat">
                  Welcome to {channel.name}! There are no messages yet.
                </Card>
              ) : (
                groupedMessages.map(({ date, messages }, index) => (
                  <div key={index}>
                    <div className="chatbox__chat__date-badge">{date}</div>
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        ref={(el) => (messageRefs.current[message.id] = el)}
                        className={
                          highlightedMessageId === message.id
                            ? "highlight-message"
                            : ""
                        }
                        style={{ marginBottom: "19px" }}
                        id={`message-${message.id}`}
                      >
                        <MessageCard
                          message={message}
                          scrollToBottom={scrollToBottom}
                          pinMessage={canSendMessages ? pinMessage : null}
                          deleteMessage={deleteMessage}
                          editMessage={editMessage}
                          chatId={chatId}
                          userRole={userRole}
                          isCollaborator={isCollaborator}
                        />
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
      {isSending && (
        <div className="chatbox__sending-spinner">
          <Spin size="large" style={{ color: "#19541f" }} />
        </div>
      )}
      {/* Input Editor */}
      {!isEditing && (
        <div className="chatbox__input-area">
          {isLoadingUsers ? (
            <div className="chatbox__no-permission-message">
              <Spin />
            </div>
          ) : canSendMessages ? (
            <InputEditor
              key={chatId}
              handleSendMessage={handleSendMessage}
              handleScheduleMessage={sendScheduledMessage}
              userId={userId}
              chatId={chatId}
              userRole={userRole}
            />
          ) : (
            <div className="chatbox__no-permission-message">
              {userRole === "Publisher"
                ? "You must be added as a collaborator to send messages in this channel."
                : "You don't have permission to send messages in this channel."}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChatBox;
