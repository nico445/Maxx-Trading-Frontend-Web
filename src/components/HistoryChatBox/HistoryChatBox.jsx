/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import { Typography, Avatar, Image, Spin, Button } from "antd";
import {
  PlayCircleFilled,
  PauseCircleFilled,
  AudioOutlined,
  LinkOutlined,
} from "@ant-design/icons";
import "./HistoryChatBox.css";
import { useEffect, useState, useRef } from "react";
import { useLinkPreviews } from "../../contexts/LinkPreviewContext";
import DOMPurify from "dompurify";
import axios from "axios";
import { useMemo } from "react";

const { Text, Title } = Typography;

const MessageItem = ({ messageItem }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioDuration, setAudioDuration] = useState("0:00");
  const [progress, setProgress] = useState(0);
  const [linkPreviews, setLinkPreviews] = useState([]);
  const [loadingLinks, setLoadingLinks] = useState(false);
 
  const audioRef = useRef(null);
  const { addPreviewToCache, getPreviewFromCache } = useLinkPreviews();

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

  const extractDomain = (url) => {
    try {
      const domain = new URL(url).hostname.replace("www.", "");
      return domain;
    } catch (error) {
      console.log("Error extracting domain:", error);
      return url;
    }
  };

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
    const preview = linkPreviews[index];

    return (
      <div
        className="link-preview-container"
        onClick={() => window.open(link.url, "_blank")}
        key={index}
      >
        {preview?.image ? (
          <div className="link-preview-image">
            <Image
              src={preview.image}
              alt={preview.title}
              width={120}
              height={80}
              style={{ objectFit: "cover" }}
              preview={false}
            />
          </div>
        ) : (
          <div className="link-preview-icon">
            <LinkOutlined />
          </div>
        )}

        <div className="link-preview-content">
          <Text strong className="link-preview-title">
            {preview?.title || extractDomain(link.url)}
          </Text>
          {preview?.description && (
            <Text className="link-preview-description">
              {preview.description.length > 100
                ? `${preview.description.substring(0, 97)}...`
                : preview.description}
            </Text>
          )}
          <Text type="secondary" className="link-preview-domain">
            {extractDomain(link.url)}
          </Text>
        </div>
      </div>
    );
  };

  const renderAudioPreview = (audioUrl) => {
    if (!audioUrl) return null;

    const filename = audioUrl.split("/").pop().split(".").shift();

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
        <Text className="audio-filename">{filename}</Text>
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={() => {
            const duration = audioRef.current.duration;
            const minutes = Math.floor(duration / 60);
            const seconds = Math.floor(duration % 60);
            setAudioDuration(`${minutes}:${seconds < 10 ? "0" : ""}${seconds}`);
          }}
          className="audio-element"
        />
      </div>
    );
  };

  const MediaContent = ({ media }) => {
    if (!media?.url) return null;

    if (isAudioFile(media.url)) {
      return renderAudioPreview(media.url);
    }

    if (media.type === "video") {
      return (
        <div className="video-preview-container">
          <div
            className="video-thumbnail"
            onClick={() => window.open(media.url, "_blank")}
          >
            <div className="video-thumbnail-overlay">
              <PlayCircleFilled className="play-icon" />
            </div>
            <video
              src={media.url}
              className="video-thumbnail-preview"
              muted
              preload="metadata"
              playsInline
            />
          </div>
        </div>
      );
    }

    return <Image src={media.url} className="image-preview" preview={false} />;
  };

  const renderMessageContent = () => {
    const renderContentText = () => {
      if (!messageItem.message.content) return null;

      if (linkPreviews.length > 0) {
        const textWithoutUrls = messageItem.message.content
          .replace(/(https?:\/\/[^\s]+)/g, "")
          .trim();
        if (!textWithoutUrls) return null;

        return (
          <div
            className="message-text"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(textWithoutUrls),
            }}
          />
        );
      }

      return (
        <div
          className="message-text"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(messageItem.message.content),
          }}
        />
      );
    };

    return (
      <>
        {renderContentText()}
        {messageItem.message.image && (
          <MediaContent media={messageItem.message.image} />
        )}
        {messageItem.message.audio && (
          <MediaContent media={messageItem.message.audio} />
        )}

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

  // Load link previews when component mounts
  useEffect(() => {
    const loadLinkPreviews = async () => {
      if (messageItem.message.content) {
        const extractedLinks = extractUrlsFromText(messageItem.message.content);
        if (extractedLinks.length > 0) {
          setLoadingLinks(true);
          const previews = await Promise.all(
            extractedLinks.map((link) => fetchLinkPreview(link.url))
          );
          setLinkPreviews(previews);
          setLoadingLinks(false);
        }
      }
    };

    loadLinkPreviews();
  }, [messageItem.message.content]);

  return (
    <div className="message-card">
      <div className="message-time">{messageItem.time}</div>
      <div className="message-content-wrapper">
        <div className="message-header">
          <Text className="sender-name">
            {messageItem.user?.firstName
              ? `${messageItem.user.firstName} ${messageItem.user.lastName}`
              : `${messageItem.message.system_sender?.firstName} ${messageItem.message.system_sender?.lastName}`}
          </Text>
        </div>
        <div className="message-content">{renderMessageContent()}</div>
      </div>
    </div>
  );
};

const HistoryChatBox = ({ chatId }) => {
  const [messages, setMessages] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [isAtTop, setIsAtTop] = useState(true);
  const containerRef = useRef(null);
  const limit = 5;

  const BASE_URL = import.meta.env.VITE_API_URL;

  // Función para cargar mensajes paginados
  const fetchMessages = async (pageNum) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${BASE_URL}/messages/chat/${chatId}?page=${pageNum}&limit=${limit}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const newMessages = response.data.data.messages
        .filter((message) => message.status !== "deleted")
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

      if (newMessages.length < limit) setHasMore(false);

      return newMessages;
    } catch (error) {
      console.error("Error fetching messages:", error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Cargar mensajes iniciales
  useEffect(() => {
    const loadInitialMessages = async () => {
      const initialMessages = await fetchMessages(1);
      setMessages(initialMessages);
    };
    loadInitialMessages();
  }, [chatId]);

  // Cargar más mensajes
  const loadMoreMessages = async () => {
    if (loading || !hasMore) return;

    const nextPage = currentPage + 1;
    const newMessages = await fetchMessages(nextPage);

    if (newMessages.length > 0) {
      setMessages((prev) => {
        const combined = [...prev, ...newMessages];
        return combined.sort(
          (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        );
      });
      setCurrentPage(nextPage);
    }
  };

  // Agrupar y ordenar mensajes
  const { groupedMessages, sortedDates } = useMemo(() => {
    const grouped = messages.reduce((acc, message) => {
      const date = new Date(message.timestamp).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      if (!acc[date]) acc[date] = [];
      acc[date].push({
        id: message.id,
        time: new Date(message.timestamp).toLocaleTimeString("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        message,
        user: message.userId,
        isRead: message.status === "read",
      });

      return acc;
    }, {});

    const dates = Object.keys(grouped).sort((a, b) => {
      return new Date(a) - new Date(b);
    });

    return { groupedMessages: grouped, sortedDates: dates };
  }, [messages]);

  // Función para recargar desde el principio
  const reloadMessages = async () => {
    setCurrentPage(1);
    setHasMore(true);
    const initialMessages = await fetchMessages(1);
    setMessages(initialMessages);
  };

  // Manejar scroll para detectar posición
  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollTop } = containerRef.current;
      setIsAtTop(scrollTop === 0);

      // Carga infinita al llegar al tope
      if (scrollTop === 0 && !loading && hasMore) {
        loadMoreMessages();
      }
    }
  };

  // Efecto para el scroll
  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, [loading, hasMore]);

  return (
    <div className="history-container">
      <div className="messages-controls">
        {hasMore ? (
          <Button
            onClick={loadMoreMessages}
            loading={loading}
            className="load-more-button"
            disabled={loading}
          >
            Load Older Messages
          </Button>
        ) : (
          <div className="end-messages-control">
            <div className="no-more-messages">No more older messages</div>
            <Button onClick={reloadMessages} className="reload-button">
              Reload New Messages
            </Button>
          </div>
        )}
      </div>

      <div className="messages-scroll-container" ref={containerRef}>
        {loading && messages.length === 0 && (
          <div className="loading-indicator">
            <Spin size="large" style={{ color: "#19541f" }} />
          </div>
        )}

        {sortedDates.map((date) => (
          <div key={date} className="date-section">
            <Title level={4} className="date-title">
              {date}
            </Title>
            <div className="messages-container">
              {groupedMessages[date].map((messageItem) => (
                <MessageItem key={messageItem.id} messageItem={messageItem} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryChatBox;
