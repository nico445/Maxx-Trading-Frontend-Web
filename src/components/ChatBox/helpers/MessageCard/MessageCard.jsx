/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import {
  Card,
  Row,
  Col,
  Typography,
  Space,
  Dropdown,
  Image as AntdImg,
  Spin,
  Modal,
  Button,
  Input,
  Tooltip,
  notification,
} from "antd";
import Icon, {
  EyeFilled,
  MoreOutlined,
  PlayCircleFilled,
  PauseCircleFilled,
  AudioOutlined,
  LinkOutlined,
  FullscreenOutlined,
  CloseOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import React, { useState, useEffect, useRef } from "react";
import DOMPurify from "dompurify";
import "./MessageCard.css";
import { useLinkPreviews } from "../../../../contexts/LinkPreviewContext";
import ReactMarkdown from "react-markdown";

const { Text } = Typography;

const PinIcon = (props) => {
  return (
    <Icon
      component={() => {
        return (
          <svg
            width="17"
            height="18"
            viewBox="0 0 17 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.47731 11.8362L1.4797 7.77468C1.15989 7.3956 0.712161 6.44249 1.4797 5.66268C2.43913 4.68791 6.20086 5.09006 6.27684 5.01286L9.30287 1.93292C9.99579 1.22892 11.7974 0.243314 13.4604 1.93292L14.8995 3.39507C16.5625 5.08468 15.5925 6.91508 14.8995 7.61908L11.8735 10.699C11.7136 11.024 12.1933 14.4356 11.2339 15.5729C10.4663 16.4826 9.52823 15.952 9.15512 15.5729L5.47731 11.8362ZM5.47731 11.8362L1 16.3852"
              stroke="#A8A8A8"
              strokeWidth="1.77521"
              strokeLinecap="round"
            />
          </svg>
        );
      }}
      {...props}
    />
  );
};

const MessageCard = ({
  message,
  pinMessage,
  chatId,
  deleteMessage,
  editMessage,
  userRole,
  isCollaborator,
  userId,
}) => {
  const { content, timestamp, views, image, audio } = message || {};
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioDuration, setAudioDuration] = useState("0:00");
  const [progress, setProgress] = useState(0);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [linkPreviews, setLinkPreviews] = useState([]);
  const [loadingLinks, setLoadingLinks] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(message.content);
  const [newMediaFile, setNewMediaFile] = useState(null);
  const [isMediaUploading, setIsMediaUploading] = useState(false);

  const videoRef = useRef(null);
  const audioRef = useRef(null);

  const handlePinMessage = () => {
    if (typeof pinMessage !== "function") return;
    pinMessage(chatId, message.id);
  };

  const handleEditMessage = async () => {
    try {
      setIsMediaUploading(true);

      if (newMediaFile) {
        // Caso con archivo multimedia
        const formData = new FormData();
        formData.append("content", editedContent);
        formData.append("image", newMediaFile);

        await editMessage(message.id, formData);
      } else {
        // Caso solo texto
        await editMessage(message.id, editedContent);
      }

      setIsEditing(false);
      setNewMediaFile(null);

      notification.success({
        message: "Success",
        description: "Message updated successfully",
      });
    } catch (error) {
      console.error("Edit error:", error);
    } finally {
      setIsMediaUploading(false);
    }
  };

  const handleDeleteMessage = async () => {
    try {
      await deleteMessage(message.id, chatId);
    } catch (error) {
      console.error("Error to delete:", error);
    }
  };

  const isOwnMessage =
    message?.userId?._id === userId ||
    message?.userId?.id === userId ||
    message?.userId === userId;
  message?.system_sender && (userRole === "Admin" || userRole === "Superadmin");

  const isAdminMessage =
    message?.userId?.role === "Admin" ||
    message?.userId?.role === "Superadmin" ||
    message?.system_sender?.role === "Admin" ||
    message?.system_sender?.role === "superadmin";

  const canEditMessage =
    userRole === "Admin" ||
    userRole === "Superadmin" ||
    (userRole === "Publisher" &&
      isOwnMessage &&
      isCollaborator &&
      !isAdminMessage);

  const canDeleteMessage =
    userRole === "Admin" ||
    userRole === "Superadmin" ||
    (userRole === "Publisher" &&
      isOwnMessage &&
      isCollaborator &&
      !isAdminMessage);

  const canPin =
    userRole === "Admin" ||
    userRole === "Superadmin" ||
    (userRole === "Publisher" &&
      isOwnMessage &&
      isCollaborator &&
      !isAdminMessage);

  const messageDropdownItems = [
    ...(canPin === true
      ? [
          {
            label: (
              <Tooltip
                title={!pinMessage ? "Only collaborators can pin messages" : ""}
              >
                <div>Pin</div>
              </Tooltip>
            ),
            icon: <PinIcon />,
            key: "pin",
            disabled: !pinMessage,
            onClick: handlePinMessage,
          },
        ]
      : []),
    ...(canEditMessage === true
      ? [
          {
            label: "Edit",
            icon: <EditOutlined />,
            key: "edit",
            disabled: !canEditMessage,
            onClick: () => {
              setEditedContent(content);
              setIsEditing(true);
              setNewMediaFile(null);
            },
          },
        ]
      : []),
    ...(canDeleteMessage === true
      ? [
          {
            label: "Delete",
            icon: <DeleteOutlined />,
            key: "delete",
            disabled: !canDeleteMessage,
            danger: true,
            className: "menu-item-delete",
            onClick: () => {
              Modal.confirm({
                title: "Do you want to delete this message?",
                content: "This action cannot be undone",
                okText: "Yes, delete",
                okType: "danger",
                cancelText: "Cancel",
                onOk: handleDeleteMessage,
              });
            },
          },
        ]
      : []),
  ];

  const isAudioFile = (url) => {
    if (!url) return false;
    const audioExtensions = [".mp3", ".wav", ".ogg", ".m4a", ".aac"];
    return audioExtensions.some((ext) => url.toLowerCase().includes(ext));
  };

  const extractUrlsFromText = (text) => {
    if (!text) return [];
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urls = text.match(urlRegex) || [];
    return urls.map((url) => ({ url }));
  };

  const { addPreviewToCache, getPreviewFromCache } = useLinkPreviews();

  const fetchLinkPreview = async (url) => {
    const cachedPreview = getPreviewFromCache(url);
    if (cachedPreview) {
      return cachedPreview;
    }

    try {
      const response = await fetch(
        `https://api.linkpreview.net/?key=${
          import.meta.env.VITE_API_KEY_LINK
        }&q=${encodeURIComponent(url)}`
      );
      const data = await response.json();
      const preview = {
        title: data.title || extractDomain(url),
        description: data.description || "",
        image: data.image || "",
        url: data.url || url,
      };

      addPreviewToCache(url, preview);
      return preview;
    } catch (error) {
      console.error("Error:", error);
      return { title: extractDomain(url), url, isFallback: true };
    }
  };

  const extractDomain = (url) => {
    try {
      const domain = new URL(url).hostname.replace("www.", "");
      return domain;
    } catch (error) {
      console.error("Error extracting domain:", error);
      return url;
    }
  };

  useEffect(() => {
    const extractedLinks =
      !image && content ? extractUrlsFromText(content) : [];

    if (extractedLinks.length > 0) {
      setLoadingLinks(true);
      const fetchAllLinks = async () => {
        const previews = await Promise.all(
          extractedLinks.map((link) => fetchLinkPreview(link.url))
        );
        setLinkPreviews(previews);
        setLoadingLinks(false);
      };
      fetchAllLinks();
    } else {
      setLinkPreviews([]);
    }
  }, [content, image]);

  useEffect(() => {
    if (image?.url) {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setIsLoading(false);
    }
  }, [image]);

  useEffect(() => {
    const audioElement = audioRef.current;

    if (audioElement) {
      const handleLoadedMetadata = () => {
        const duration = audioElement.duration;
        const minutes = Math.floor(duration / 60);
        const seconds = Math.floor(duration % 60);
        setAudioDuration(`${minutes}:${seconds < 10 ? "0" : ""}${seconds}`);
      };

      audioElement.addEventListener("loadedmetadata", handleLoadedMetadata);

      return () => {
        audioElement.removeEventListener(
          "loadedmetadata",
          handleLoadedMetadata
        );
      };
    }
  }, []);

  const handleTimeUpdate = () => {
    const audioElement = audioRef.current;
    if (audioElement) {
      const { currentTime, duration } = audioElement;
      setProgress((currentTime / duration) * 100 || 0);

      const minutes = Math.floor(currentTime / 60);
      const seconds = Math.floor(currentTime % 60);
      setAudioDuration(`${minutes}:${seconds < 10 ? "0" : ""}${seconds}`);
    }
  };

  const handleProgressChange = (e) => {
    const newProgress = e.target.value;
    setProgress(newProgress);
    const audioElement = audioRef.current;
    if (audioElement) {
      audioElement.currentTime = (newProgress / 100) * audioElement.duration;
    }
  };
  const renderLinkPreview = (link, index) => {
    return (
      <div key={index} className="link-only">
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="link-text"
        >
          {link.url}
        </a>
      </div>
    );
  };

  // const renderLinkPreview = (link, index) => {
  //   const preview = linkPreviews[index];

  //   return (
  //     <div key={index} className="link-preview-wrapper">
  //       {/* 🔹 Mostrar el link en texto plano antes de la tarjeta */}
  //       <div className="link-plain-text">
  //         <a href={link.url} target="_blank" rel="noopener noreferrer">
  //           {link.url}
  //         </a>
  //       </div>

  //       {/* Tarjeta de preview */}
  //       <div
  //         className="link-preview-container"
  //         onClick={() => window.open(link.url, "_blank")}
  //       >
  //         {preview?.image ? (
  //           <div className="link-preview-image">
  //             <AntdImg
  //               src={preview.image}
  //               alt={preview.title}
  //               width={120}
  //               height={80}
  //               style={{ objectFit: "cover" }}
  //             />
  //           </div>
  //         ) : (
  //           <div className="link-preview-icon">
  //             <LinkOutlined />
  //           </div>
  //         )}

  //         <div className="link-preview-content">
  //           <Text strong className="link-preview-title">
  //             {preview?.title || extractDomain(link.url)}
  //           </Text>
  //           {preview?.description && (
  //             <Text className="link-preview-description">
  //               {preview.description.length > 100
  //                 ? `${preview.description.substring(0, 97)}...`
  //                 : preview.description}
  //             </Text>
  //           )}
  //           <Text type="secondary" className="link-preview-domain">
  //             {extractDomain(link.url)}
  //           </Text>
  //         </div>
  //       </div>
  //     </div>
  //   );
  // };

  const renderVideoPreview = () => {
    if (!image?.url) return null;

    return (
      <div className="video-preview-container">
        <div
          className="video-thumbnail"
          onClick={() => setShowVideoModal(true)}
        >
          <div className="video-thumbnail-overlay">
            <PlayCircleFilled className="play-icon" />
            <FullscreenOutlined className="fullscreen-icon" />
          </div>
          <video
            src={image.url}
            className="video-thumbnail-preview"
            muted
            preload="metadata"
            playsInline
          />
        </div>

        <Modal
          open={showVideoModal}
          onCancel={() => setShowVideoModal(false)}
          footer={null}
          width="70%"
          styles={{
            body: {
              padding: "0",
              backgroundColor: "transparent",
              position: "relative",
            },
            mask: {
              backgroundColor: "rgba(0, 0, 0, 0.8)",
            },
          }}
          centered
          destroyOnClose
          className="video-modal"
          closeIcon={
            <div className="custom-close-icon">
              <CloseOutlined style={{ fontSize: "24px", color: "#fff" }} />
            </div>
          }
        >
          <div className="video-modal-container">
            <video
              ref={videoRef}
              controls
              autoPlay
              className="video-player-modal"
            >
              <source
                src={image.url}
                type={`video/${image.url.split(".").pop()}`}
              />
            </video>
          </div>
        </Modal>
      </div>
    );
  };

  const renderImagePreview = () => {
    if (!image?.url) return null;

    return (
      <AntdImg
        src={image.url}
        alt="message-image"
        className="message-image-preview"
        onLoad={() => setIsLoading(false)}
      />
    );
  };

  const renderAudioPreview = () => {
    const audioUrl = image?.url || audio?.url;
    if (!audioUrl) return null;

    return (
      <div className="audio-preview-container">
        <div className="audio-waveform-container">
          <AudioOutlined className="audio-waveform-icon" />
        </div>
        <div className="audio-controls-container">
          <button
            className="audio-play-button"
            onClick={() => {
              if (!audioRef.current) return;

              if (isPlaying) {
                audioRef.current.pause();
              } else {
                audioRef.current.play();
              }
              setIsPlaying(!isPlaying);
            }}
          >
            {isPlaying ? (
              <PauseCircleFilled className="audio-control-icon" />
            ) : (
              <PlayCircleFilled className="audio-control-icon" />
            )}
          </button>
          <input
            type="range"
            className="audio-progress-bar"
            min="0"
            max="100"
            value={progress}
            onChange={handleProgressChange}
          />
          <Text className="audio-duration">{audioDuration}</Text>
        </div>

        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          className="audio-element"
        />
      </div>
    );
  };

  const renderMediaContent = (media) => {
    if (!media?.url) return null;

    if (isAudioFile(media.url)) {
      return (
        <div className="message-media-container">
          {isLoading && (
            <div className="media-loading-spinner">
              <Spin size="large" style={{ color: "#19541f" }} />
            </div>
          )}
          {renderAudioPreview()}
        </div>
      );
    }

    return (
      <div className="message-media-container">
        {isLoading && (
          <div className="media-loading-spinner">
            <Spin size="large" style={{ color: "#19541f" }} />
          </div>
        )}
        {media.type === "video" ? renderVideoPreview() : renderImagePreview()}
      </div>
    );
  };

  const renderMessageContent = () => {
    if (!message) return null;

    if (isEditing) {
      return (
        <div style={{ marginTop: 8 }}>
          <Input.TextArea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            autoSize={{ minRows: 1, maxRows: 6 }}
            style={{ marginBottom: 8 }}
          />

          {/* Sección para reemplazar multimedia */}
          {image && (
            <div style={{ marginBottom: 12 }}>
              <Text
                type="secondary"
                style={{ display: "block", marginBottom: 4 }}
              >
                Replace media (optional)
              </Text>
              <input
                type="file"
                accept="image/*, video/*, audio/*, .jpg, .jpeg, .png, .gif, .mp4, .webm, .mov, .quicktime, .mp3, .wav, .ogg, .m4a, .aac"
                onChange={(e) => setNewMediaFile(e.target.files?.[0] || null)}
              />
              {newMediaFile && (
                <Text type="secondary" style={{ fontSize: 12, marginTop: 4 }}>
                  Selected: {newMediaFile.name}
                </Text>
              )}
            </div>
          )}

          <div style={{ display: "flex", gap: 8 }}>
            <Button
              size="small"
              onClick={() => setIsEditing(false)}
              className="edit-cancel-btn"
            >
              Cancel
            </Button>
            <Button
              size="small"
              onClick={handleEditMessage}
              className="edit-save-btn"
              loading={isMediaUploading}
            >
              Save
            </Button>
          </div>
        </div>
      );
    }

    const renderContentText = () => {
      if (!content) return null;

      if (linkPreviews.length > 0) {
        const textWithoutUrls = content
          .replace(/(https?:\/\/[^\s]+)/g, "")
          .trim();

        if (!textWithoutUrls) return null;

        return (
          <div
            className="message-text-content"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(textWithoutUrls),
            }}
          />
        );
      }

      return (
        <div
          className="message-text-content"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(content),
          }}
        />
      );
    };

    return (
      <>
        {renderContentText()}
        {image && renderMediaContent(image)}
        {audio && renderMediaContent(audio)}

        {linkPreviews.map((preview, index) => (
          <div key={index} className="message-link-container">
            {loadingLinks ? (
              <Spin size="small" style={{ color: "#19541f" }} />
            ) : (
              renderLinkPreview({ url: preview.url }, index)
            )}
          </div>
        ))}
      </>
    );
  };

  const renderReactions = () => {
    if (!message.messageReactions || message.messageReactions.length === 0) {
      return null;
    }

    const reactionCounts = message.messageReactions.reduce((acc, reaction) => {
      acc[reaction.reaction] = (acc[reaction.reaction] || 0) + 1;
      return acc;
    }, {});

    const validReactions = Object.entries(reactionCounts).filter(
      ([_, count]) => count > 0
    );

    if (validReactions.length === 0) return null;

    return (
      <div className="message-reactions-bubble">
        {validReactions.map(([emoji, count]) => (
          <div key={emoji} style={{ display: "flex", alignItems: "center" }}>
            <span style={{ fontSize: "13px" }}>{emoji}</span>
            {count > 1 && (
              <span
                style={{
                  fontSize: "10px",
                  marginLeft: "2px",
                  color: "#65676b",
                }}
              >
                {count}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  };

  if (!message) return null;

  return (
    <Row className="messageCard__main-container">
      <Col>
        <Card className="messageCard__card--container">
          <div style={{ display: "flex" }}>
            <div style={{ flexGrow: 1 }}>
              <div className="messageCard__card--name">
                <p>
                  {message.userId &&
                  typeof message.userId === "object" &&
                  message.userId.firstName
                    ? `${message.userId.firstName} ${message.userId.lastName}`
                    : message.system_sender
                    ? `${message.system_sender.firstName} ${message.system_sender.lastName}`
                    : "Unknown"}
                </p>
              </div>

              <div className="messageCard__card--dropdown">
                <Dropdown
                  menu={{ items: messageDropdownItems }}
                  trigger={["click"]}
                >
                  <a onClick={(e) => e.preventDefault()}>
                    <Space>
                      <MoreOutlined style={{ color: "#838383" }} />
                    </Space>
                  </a>
                </Dropdown>
              </div>

              <div className="message-content-wrapper">
                {renderMessageContent()}
              </div>
            </div>
          </div>

          <div className="messageCard__card--footer">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                width: "100%",
                gap: "8px",
              }}
            >
              <div className="messageCard__card--footer-time">
                <Text type="secondary">
                  {timestamp
                    ? new Date(timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : ""}
                </Text>
              </div>

              {renderReactions()}
            </div>
          </div>
        </Card>
      </Col>
    </Row>
  );
};

export default MessageCard;
