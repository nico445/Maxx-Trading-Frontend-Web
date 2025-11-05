/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import "./PinnedMessage.css";
import pinnedIcon from "../../assets/svg/pinned-icon.svg";
import { Button, Typography } from "antd";
import {
  DeleteOutlined,
  PlayCircleFilled,
  AudioOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

const PinnedMessage = ({
  pinnedMessage,
  onDeletePinnedMessage,
  onClick,
  userId,
  userRole,
  isCollaborator,
}) => {
  if (!pinnedMessage || pinnedMessage.length === 0) return null;
 

  // Función para eliminar etiquetas HTML
  const stripHtml = (html) => {
    if (!html) return "";
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const handleContainerClick = (e) => {
    // Evitar que el clic en los botones active el scroll
    if (e.target.closest("button")) return;
    onClick?.();
  };

  // Función para formatear la fecha
  const formatMessageDate = (timestamp) => {
    if (!timestamp) return "";

    const date = new Date(timestamp);
    const now = new Date();

    // Si el mensaje es de hoy
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    // Si el mensaje es de ayer
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return `Ayer ${date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    }

    // Si es de la misma semana
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    if (diffDays < 7) {
      return date.toLocaleDateString([], {
        weekday: "long",
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    // Para mensajes más antiguos
    return date.toLocaleDateString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isAudioFile = (url) => {
    if (!url) return false;
    const audioExtensions = [".mp3", ".wav", ".ogg", ".m4a", ".aac"];
    return audioExtensions.some((ext) => url.toLowerCase().endsWith(ext));
  };

  const renderMediaContent = () => {
    if (!pinnedMessage.message?.image && !pinnedMessage.message?.audio)
      return null;

    const mediaUrl =
      pinnedMessage.message.image?.url || pinnedMessage.message.audio?.url;

    if (isAudioFile(mediaUrl)) {
      return (
        <div className="pinned-message-media">
          <AudioOutlined className="media-icon" />
          <span>Audio</span>
        </div>
      );
    }

    if (pinnedMessage.message.image?.type === "video") {
      return (
        <div className="pinned-message-media">
          <PlayCircleFilled className="media-icon" />
          <span>Video</span>
        </div>
      );
    }

    if (mediaUrl) {
      return (
        <div className="pinned-message-image">
          <img
            src={mediaUrl}
            alt="Pinned Message"
            style={{
              width: "80px",
              height: "auto",
              borderRadius: "4px",
              marginTop: "8px",
            }}
          />
        </div>
      );
    }

    return null;
  };
 




  const canDeletePinned =
    userRole === "Admin" ||
    userRole === "Superadmin" ||
    (userRole === "Publisher" && isCollaborator);



  return (
    <div className="pinned-message" onClick={handleContainerClick}>
      <div className="pinned-message-border" />

      <div className="pinned-message-content">
        <div className="pinned-message-text">
          <div className="pinned-message-header">
            {pinnedMessage.message?.userId && (
              <Text strong className="pinned-message-sender">
                {pinnedMessage.message.userId.firstName}{" "}
                {pinnedMessage.message.userId.lastName}
              </Text>
            )}
            <Text type="secondary" className="pinned-message-time">
              {formatMessageDate(pinnedMessage.message?.timestamp)}
            </Text>
          </div>

          {pinnedMessage.message?.content && (
            <div className="pinned-message-description">
              {stripHtml(pinnedMessage.message.content)}
            </div>
          )}
          {renderMediaContent()}
        </div>
      </div>

      <div className="pinned-message-icon">
        {canDeletePinned === true && (
          <Button
            type="text"
            icon={<DeleteOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              onDeletePinnedMessage(pinnedMessage.id);
            }}
            className="pinned-message-delete-btn"
          />
        )}
        <img src={pinnedIcon} alt="Pinned Icon" />
      </div>
    </div>
  );
};

export default PinnedMessage;
