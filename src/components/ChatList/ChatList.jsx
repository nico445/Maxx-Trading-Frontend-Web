/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import {
  Avatar,
  List,
  Col,
  Row,
  Input,
  Button,
  message,
  Modal,
  Drawer,
  Switch,
  Tag,
} from "antd";
import { SearchOutlined } from "@ant-design/icons";
import ChatBox from "../ChatBox/main/ChatBox.jsx";
import NewChat from "../NewChat/NewChat.jsx";
import "./ChatList.css";
import { jwtDecode } from "jwt-decode";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API_ROUTES } from "../../config/apiEndpoints";
import TablePagination from "../UserTable/helpers/TablePagination";
import { useGetChatIdByChannelQuery } from "../../store/reducers/apiSlice.js";
import { useMediaQuery } from "react-responsive";

const ChatList = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedChat, setSelectedChat] = useState(null);
  const [isHistory, setIsHistory] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [userId, setUserId] = useState(null);
  const [chatId, setChatId] = useState(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [openNewChat, setOpenNewChat] = useState(false);
  const [viewingArchived, setViewingArchived] = useState(false);

  const isMobile = useMediaQuery({ maxWidth: 550 });
  const isTablet = useMediaQuery({ minWidth: 551, maxWidth: 800 });
  const isDesktop = useMediaQuery({ minWidth: 801 });

  const {
    data: channels = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["channels"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await axios.get(API_ROUTES.CREATE_GROUP_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data.data;
    },
  });

  const { data: chatIdData } = useGetChatIdByChannelQuery(selectedChat?.id, {
    skip: !selectedChat,
  });

  useEffect(() => {
    setChatId(chatIdData?.data?.id);
  }, [chatIdData, isError, chatId]);

  // separar activos y archivados
  const activeChats = channels.filter(
    (c) =>
      c.status === "active" &&
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const archivedChats = channels.filter(
    (c) =>
      c.status === "archived" &&
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const listToShow = viewingArchived ? archivedChats : activeChats;

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = listToShow.slice(startIndex, endIndex);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decodedToken = jwtDecode(token);
      setUserRole(decodedToken.role);
      setUserId(decodedToken.userId);
    }
  }, []);

  const handleDeleteChannel = async (channelId) => {
    Modal.confirm({
      title: "Are you sure you want to delete this channel?",
      content: "This action is irreversible.",
      okText: "Yes, delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const token = localStorage.getItem("token");
          await axios.delete(`${API_ROUTES.DELETE_CHANNEL_URL}/${channelId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          queryClient.invalidateQueries({ queryKey: ["channels"] });

          if (selectedChat?.id === channelId) {
            setSelectedChat(null);
          }

          message.success("Channel deleted successfully!");
        } catch (error) {
          message.error("Error deleting channel. Please try again later.");
        }
      },
    });
  };

  const handleSelectChat = (chat) => {
    setSelectedChat(chat);
    setDrawerVisible(true);
  };

  const renderChatContent = () => {
    return (
      <Drawer
        placement="right"
        width={isDesktop ? "60%" : "100%"}
        rootStyle={{
          position: "fixed",
          left: isDesktop ? "auto" : "0",
          right: isDesktop ? "0" : "auto",
        }}
        height="100%"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        mask={!isDesktop}
        maskClosable={!isDesktop}
        closable={true}
        className={`chat-drawer ${
          isDesktop ? "desktop-drawer" : "mobile-drawer"
        }`}
        style={{
          position: "fixed",
          body: {
            padding: 0,
            overflow: "hidden",
          },
        }}
      >
        {selectedChat && (
          <div
            style={{
              height: "100vh",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <ChatBox
              channel={selectedChat}
              chatId={chatIdData?.data?.id}
              setIsHistory={setIsHistory}
              isHistory={isHistory}
              userId={userId}
              handleDeleteChannel={handleDeleteChannel}
              handleUpdateChat={(chatId, updatedData) => {
                queryClient.setQueryData(["channels"], (oldData = []) => {
                  return (oldData || []).map((channel) => {
                    const matches =
                      String(channel.id) === String(chatId) ||
                      String(channel.uuid) === String(chatId);
                    return matches ? { ...channel, ...updatedData } : channel;
                  });
                });

                if (updatedData?.status === "archived" && !viewingArchived) {
                  // Cuando archivas un canal y no estás viendo archivados, cerrar chat
                  setSelectedChat(null);
                  setDrawerVisible(false);
                }

                if (updatedData?.status === "active" && viewingArchived) {
                  // Cuando desarchivas un canal y estás viendo archivados, cerrar chat
                  setSelectedChat(null);
                  setDrawerVisible(false);

                  // También opcional: cambiar para mostrar la lista activa
                  setViewingArchived(false);
                  setCurrentPage(1);
                }
              }}
              isMobile={isMobile || isTablet}
              onCloseDrawer={() => setDrawerVisible(false)}
            />
          </div>
        )}
      </Drawer>
    );
  };

  return (
    <>
      <Row gutter={0}>
        <Col
          xs={24}
          sm={24}
          md={drawerVisible ? 10 : 24}
          lg={drawerVisible ? 8 : 24}
          className="chatlist__container"
        >
          <div className="chatlist__header">
            <Input
              size="large"
              placeholder="Search"
              prefix={<SearchOutlined />}
              className="chatlist__search-bar"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="chatlist__title">
              <p>{viewingArchived ? "Archived Channels" : "Channels"}</p>
              {(userRole === "Admin" || userRole === "Superadmin") && (
                <Button
                  size="large"
                  onClick={() => setOpenNewChat(true)}
                  className="chatlist__create-btn"
                >
                  Create Channel
                </Button>
              )}
            </div>
          </div>

          {!viewingArchived && archivedChats.length > 0 && (
            <div
              style={{
                cursor: "pointer",
                fontFamily: "Plus Jakarta Sans",
                marginTop: "2rem",
                gap: "1rem",
                transition: "all 0.3s ease",
                height: "100%",
                padding: "16px",
                background: "#fff",
              }}
              onClick={() => {
                setViewingArchived(true);
                setCurrentPage(1);
              }}
            >
              <strong>Archived</strong> ({archivedChats.length})
            </div>
          )}

          {viewingArchived && (
            <div
              style={{
                cursor: "pointer",
                fontFamily: "Plus Jakarta Sans",
                marginTop: "2rem",
                gap: "1rem",
                transition: "all 0.3s ease",
                height: "100%",
                padding: "16px",
                background: "#fff",
              }}
              onClick={() => {
                setViewingArchived(false);
                setCurrentPage(1);
              }}
            >
              ← Back to active chats
            </div>
          )}

          <div
            id="scrollableDiv"
            style={{
              height: isDesktop ? 600 : "calc(100vh - 160px)",
              overflow: "auto",
              border: 0,
              padding: 0,
              width: "100%",
            }}
          >
            <List
              dataSource={paginatedData}
              locale={{
                emptyText: "No channels found.",
              }}
              style={{
                fontFamily: "Plus Jakarta Sans",
                width: "100%",
              }}
              renderItem={(item) => (
                <List.Item
                  key={item.uuid}
                  onClick={() => handleSelectChat(item)}
                  style={{
                    cursor: "pointer",
                    width: isDesktop ? "80%" : "100%",
                    padding: "12px 16px",
                    backgroundColor:
                      selectedChat?.uuid === item.uuid
                        ? "#F5F5F5"
                        : "transparent",
                    opacity: item.status === "archived" ? 0.6 : 1,
                  }}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar size={isMobile ? 48 : 64} src={item.image.url} />
                    }
                    title={
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <a style={{ fontSize: isMobile ? "14px" : "16px" }}>
                          {item.name}
                        </a>
                        {item.status === "archived" && <Tag>Archived</Tag>}
                      </div>
                    }
                    description={item.description || <i>No description</i>}
                  />
                </List.Item>
              )}
            />
          </div>
        </Col>
      </Row>

      {listToShow.length > 0 && (
        <TablePagination
          current={currentPage}
          totalPages={Math.ceil(listToShow.length / pageSize)}
          onPageChange={(page) => setCurrentPage(page)}
        />
      )}
      {renderChatContent()}

      <NewChat
        open={openNewChat}
        setOpen={setOpenNewChat}
        containerId="newChat-drawer-container"
        onCreateChannel={() => {
          queryClient.invalidateQueries({ queryKey: ["channels"] });
          message.success("Channel created successfully!");
        }}
      />
    </>
  );
};

export default ChatList;
