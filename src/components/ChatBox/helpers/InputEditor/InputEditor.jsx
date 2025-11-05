/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import { useState, useRef, useEffect } from "react";
import {
  Button,
  Tooltip,
  Row,
  Col,
  Badge,
  Image as AntdImg,
  Card,
  notification,
  Input,
  Modal,
} from "antd";
import Icon, {
  BoldOutlined,
  ItalicOutlined,
  OrderedListOutlined,
  UnorderedListOutlined,
  LinkOutlined,
  SendOutlined,
  ScheduleOutlined,
  CodeOutlined,
  EditOutlined,
} from "@ant-design/icons";
import { useEditor, EditorContent } from "@tiptap/react";
import TextStyle from "@tiptap/extension-text-style";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import UploadButtons from "../UploadMedia/UploadMedia.jsx";
import "./InputEditor.css";
import { getLinkPreview } from "link-preview-js";
import { HardBreak } from "@tiptap/extension-hard-break";

const KeyboardIcon = (props) => {
  return (
    <Icon
      component={() => {
        return (
          <svg
            width="26"
            height="20"
            viewBox="0 -3 24 24"
            id="meteor-icon-kit__regular-keyboard"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M3 0H21C22.6569 0 24 1.34315 24 3V15C24 16.6569 22.6569 18 21 18H3C1.34315 18 0 16.6569 0 15V3C0 1.34315 1.34315 0 3 0zM3 2C2.44772 2 2 2.44772 2 3V15C2 15.5523 2.44772 16 3 16H21C21.5523 16 22 15.5523 22 15V3C22 2.44772 21.5523 2 21 2H3zM14 4C14.5523 4 15 4.44772 15 5C15 5.55228 14.5523 6 14 6C13.4477 6 13 5.55228 13 5C13 4.44772 13.4477 4 14 4zM10 4C10.5523 4 11 4.44772 11 5C11 5.55228 10.5523 6 10 6C9.44771 6 9 5.55228 9 5C9 4.44772 9.44771 4 10 4zM18 4C18.5523 4 19 4.44772 19 5C19 5.55228 18.5523 6 18 6C17.4477 6 17 5.55228 17 5C17 4.44772 17.4477 4 18 4zM14 8C14.5523 8 15 8.4477 15 9C15 9.5523 14.5523 10 14 10C13.4477 10 13 9.5523 13 9C13 8.4477 13.4477 8 14 8zM10 8C10.5523 8 11 8.4477 11 9C11 9.5523 10.5523 10 10 10C9.44771 10 9 9.5523 9 9C9 8.4477 9.44771 8 10 8zM9 14C8.44771 14 8 13.5523 8 13C8 12.4477 8.44771 12 9 12H15C15.5523 12 16 12.4477 16 13C16 13.5523 15.5523 14 15 14H9zM18 8C18.5523 8 19 8.4477 19 9C19 9.5523 18.5523 10 18 10C17.4477 10 17 9.5523 17 9C17 8.4477 17.4477 8 18 8zM6 4C6.55228 4 7 4.44772 7 5C7 5.55228 6.55228 6 6 6C5.44772 6 5 5.55228 5 5C5 4.44772 5.44772 4 6 4zM6 8C6.55228 8 7 8.4477 7 9C7 9.5523 6.55228 10 6 10C5.44772 10 5 9.5523 5 9C5 8.4477 5.44772 8 6 8z"
              fill="#8E959B"
            />
          </svg>
        );
      }}
      {...props}
    />
  );
};

const MAX_PREVIEWS = 3;

const renderExtraMediaBadge = (mediaContent) => {
  const extraCount = mediaContent.length - MAX_PREVIEWS;

  if (extraCount > 0) {
    const firstExtraMedia = mediaContent[MAX_PREVIEWS];
    const fileType = (
      firstExtraMedia?.url?.split(".").pop() || ""
    ).toLowerCase();
    const isDocument = ["pdf", "doc", "docx", "xls", "xlsx", "zip"].includes(
      fileType
    );

    return (
      <div
        className={`editor__preview--extra ${
          isDocument ? "editor__preview--extra-doc" : ""
        }`}
      >
        <Badge
          count={`+${extraCount}`}
          style={{ backgroundColor: "#19541F" }}
        />
      </div>
    );
  }
  return null;
};

const InputEditor = ({
  handleSendMessage,
  handleScheduleMessage,
  chatId,
  userId,
  userRole,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [mediaContent, setMediaContent] = useState([]);
  const [clearFiles, setClearFiles] = useState(false);
  const [showToolbar, setShowToolbar] = useState(false);
  const editorRef = useRef();
  const [isLinkInputVisible, setIsLinkInputVisible] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkPreview, setLinkPreview] = useState(null);

  const [isMobileFocused, setIsMobileFocused] = useState(false);
  const isMobile = () => window.innerWidth <= 768;

  // Estilos responsivos
  const responsiveStyles = {
    editorContainer: {
      position: "relative",
      width: "100%",
      maxWidth: "600px",
      margin: "0 auto",
      padding: isMobile() ? "8px" : "12px",
      backgroundColor: "#fff",
      borderRadius: "8px",
      boxShadow: isMobile() ? "none" : "0 1px 3px rgba(0,0,0,0.1)",
    },
    toolbarButton: {
      border: "none",
      backgroundColor: "transparent",
      padding: "4px",
      marginRight: "4px",
      fontSize: isMobile() ? "18px" : "16px",
    },
    editorContent: {
      minHeight: isMobile() && !isMobileFocused ? "40px" : "80px",
      maxHeight: isMobile() && isMobileFocused ? "200px" : "120px",
      overflowY: "auto",
      padding: "8px",
      fontSize: isMobile() ? "14px" : "16px",
      lineHeight: "1.5",
      border: "1px solid #e0e0e0",
      borderRadius: "4px",
      width: "100%",
    },
    htmlTextarea: {
      width: "100%",
      minHeight: isMobile() && !isMobileFocused ? "40px" : "80px",
      maxHeight: isMobile() && isMobileFocused ? "200px" : "120px",
      padding: "8px",
      fontSize: isMobile() ? "14px" : "16px",
      border: "1px solid #e0e0e0",
      borderRadius: "4px",
      resize: "none",
    },
    actionButtons: {
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      paddingTop: "8px",
      gap: "8px",
    },
    sendButton: {
      width: isMobile() ? "36px" : "40px",
      height: isMobile() ? "36px" : "40px",
      minWidth: "unset",
    },
  };

  // Mensajes programados
  const [showScheduler, setShowScheduler] = useState(false);
  const [scheduledDateTime, setScheduledDateTime] = useState("");
  const [isScheduling, setIsScheduling] = useState(false);

  // estado para el modo HTML raw
  const [isRawHtmlMode, setIsRawHtmlMode] = useState(false);
  const [rawHtmlContent, setRawHtmlContent] = useState("");

  const handleScheduleSubmit = async () => {
    if (!scheduledDateTime) {
      notification.error({
        message: "Error",
        description: "Please select a date and time",
      });
      return;
    }

    const selectedDate = new Date(scheduledDateTime);
    if (selectedDate <= new Date()) {
      notification.error({
        message: "Error",
        description: "Please select a future date and time",
      });
      return;
    }

    // Obtener contenido según el modo (raw HTML o editor)
    let messageContent;
    if (isRawHtmlMode) {
      messageContent = rawHtmlContent;
    } else {
      messageContent = editor.getHTML();
    }

    // Validar que haya contenido (considerando etiquetas HTML)
    const tempElement = document.createElement("div");
    tempElement.innerHTML = messageContent;
    const plainText = tempElement.textContent || tempElement.innerText || "";

    if (!plainText.trim() && mediaContent.length === 0) {
      notification.error({
        message: "Error",
        description: "Message cannot be empty",
      });
      return;
    }

    setIsScheduling(true);

    try {
      const formData = new FormData();
      const formattedDate = `${selectedDate.getFullYear()}-${(
        "0" +
        (selectedDate.getMonth() + 1)
      ).slice(-2)}-${("0" + selectedDate.getDate()).slice(-2)} ${(
        "0" + selectedDate.getHours()
      ).slice(-2)}:${("0" + selectedDate.getMinutes()).slice(-2)}`;

      // Agregar campos requeridos por el backend
      formData.append("chatId", chatId);
      formData.append("content", messageContent);
      formData.append("userId", userId);
      formData.append("scheduledAt", formattedDate);

      // Agregar archivo si existe
      if (mediaContent.length > 0) {
        formData.append("image", mediaContent[0].originFileObj);
      }

      // console.log("Enviando mensaje programado:", {
      //   chatId,
      //   content: messageContent,
      //   userId,
      //   scheduledAt: formattedDate,
      //   hasFile: mediaContent.length > 0,
      // });

      await handleScheduleMessage(formData);

      notification.success({
        message: "Message Scheduled",
        description: `Message scheduled successfully for ${formattedDate}`,
      });

      // Limpiar el editor según el modo
      if (isRawHtmlMode) {
        setRawHtmlContent("");
      } else {
        editor.commands.clearContent();
      }
      setMediaContent([]);
      setScheduledDateTime("");
      setClearFiles(true);
      setShowScheduler(false);
    } catch (error) {
      console.error("Error scheduling message:", error);
      notification.error({
        message: "Error",
        description:
          error.response?.data?.message || "Failed to schedule message",
      });
    } finally {
      setIsScheduling(false);
    }
  };

  const handleBoldClick = () => {
    editor.chain().focus().toggleBold().run();
    setShowToolbar(false);
  };

  const handleItalicClick = () => {
    editor.chain().focus().toggleItalic().run();
    setShowToolbar(false);
  };

  const handleOrderedListClick = () => {
    editor.chain().focus().toggleOrderedList().run();
    setShowToolbar(false);
  };

  const handleBulletListClick = () => {
    editor.chain().focus().toggleBulletList().run();
    setShowToolbar(false);
  };

  const handleLinkClick = () => {
    if (editor.isActive("link")) {
      handleRemoveLink();
    } else {
      handleAddLink();
    }
    setShowToolbar(false);
  };

  const handleInputChange = (value) => {
    setInputValue(value);
  };

  const handleMediaUpload = (media) => {
    setMediaContent((prevContent) => [
      ...prevContent,
      ...(Array.isArray(media) ? media : [media]),
    ]);
  };

  const handleMediaRemove = (index) => {
    setMediaContent((prevContent) => prevContent.filter((_, i) => i !== index));
  };

  // Configuración del editor Tiptap
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Link,
      Placeholder.configure({
        placeholder: "Write a message...",
        showOnlyWhenEditable: true,
        showOnlyCurrent: true,
      }),
    ],
    HardBreak,
    editorProps: {
      handlePaste: (view, event) => {
        const html = event.clipboardData.getData("text/html");
        if (html) {
          const { state, dispatch } = view;
          const { from, to } = state.selection;
          dispatch(
            state.tr.replaceWith(
              from,
              to,
              state.schema.nodeFromJSON({
                type: "paragraph",
                content: state.schema.nodes.paragraph.createAndFill().content,
              })
            )
          );
          dispatch(state.tr.setSelection(state.selection));
          view.pasteHTML(html);
          return true;
        }
        return false;
      },
      handleKeyDown: (view, event) => {
        if (event.key === "Enter" && !event.shiftKey) {
          editor.commands.setHardBreak();
          return true;
        }
        return false;
      },
    },
    content: "<p></p>",
    onUpdate: () => {
      const text = editor.getText();
      const hasLink = editor.isActive("link");
      if (!text && hasLink) {
        editor.chain().unsetLink().run();
      }
    },
  });

  const sendMessage = () => {
    // Obtener contenido según el modo (HTML raw o editor)
    let messageHtml = isRawHtmlMode ? rawHtmlContent : editor.getHTML();

    // Crear elemento temporal para verificar contenido de texto real
    const tempElement = document.createElement("div");
    tempElement.innerHTML = messageHtml;
    const plainText = tempElement.textContent || tempElement.innerText || "";

    // Validar que haya contenido (texto o archivos)
    if (!plainText.trim() && mediaContent.length === 0) {
      notification.warning({
        message: "Empty message",
        description: "Please enter text or attach a file to send",
      });
      return;
    }

    // Enviar el mensaje
    handleSendMessage(messageHtml, mediaContent, linkPreview);

    // Limpiar estados de manera consistente
    if (isRawHtmlMode) {
      setRawHtmlContent("");
    } else {
      editor.commands.clearContent();
    }

    // Resetear todos los estados relacionados
    setInputValue("");
    setMediaContent([]);
    setClearFiles(true);
    setLinkPreview(null);

    // Forzar un nuevo renderizado si es necesario
    setTimeout(() => setClearFiles(false), 100);
  };
  const toggleEditorMode = () => {
    if (isRawHtmlMode) {
      try {
        editor.commands.setContent(rawHtmlContent || "<p></p>");
      } catch (error) {
        console.error("Error setting editor content:", error);
        editor.commands.setContent("<p></p>");
      }
    } else {
      setRawHtmlContent(editor.getHTML());
    }
    setIsRawHtmlMode(!isRawHtmlMode);
  };

  const handleAddLink = () => {
    setIsLinkInputVisible(true);
  };

  const handleRemoveLink = () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
  };

  const handleLinkSubmit = async () => {
    if (linkUrl) {
      try {
        const preview = await getLinkPreview(linkUrl);
        setLinkPreview(preview);
        editor
          .chain()
          .focus()
          .extendMarkRange("link")
          .setLink({ href: linkUrl })
          .run();
      } catch (error) {
        console.error("Error fetching link preview:", error);
      }
    }
    setLinkUrl("");
    setIsLinkInputVisible(false);
  };

  const handleClickOutside = (event) => {
    if (editorRef.current && !editorRef.current.contains(event.target)) {
      setShowToolbar(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  useEffect(() => {
    setInputValue("");
    setMediaContent([]);
    setLinkPreview(null);
    setClearFiles(true);

    if (isRawHtmlMode) {
      setRawHtmlContent("");
    } else if (editor) {
      editor.commands.clearContent();
    }
  }, [chatId]);
  return (
    <>
      <Row>
        <Col flex="auto">
          <div className="editor__container">
            <Tooltip
              title={
                isRawHtmlMode
                  ? "Switch to rich text editor"
                  : "Switch to HTML mode"
              }
            >
              <button
                style={{
                  border: "none",
                  backgroundColor: "transparent",
                  marginRight: "8px",
                }}
                onClick={toggleEditorMode}
                aria-label={
                  isRawHtmlMode ? "Switch to editor" : "Switch to HTML"
                }
              >
                {isRawHtmlMode ? <CodeOutlined /> : <EditOutlined />}
              </button>
            </Tooltip>

            {!isRawHtmlMode && (
              <button
                style={{
                  border: "none",
                  backgroundColor: "transparent",
                }}
                className="icon-button"
                title="First open the toolbar and then select the text"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setShowToolbar(!showToolbar);
                }}
                aria-label="Toggle toolbar"
              >
                <KeyboardIcon />
              </button>
            )}

            {showToolbar && !isRawHtmlMode && (
              <div className="editor__toolbar">
                <Tooltip title="Bold">
                  <Button
                    icon={<BoldOutlined />}
                    shape="square"
                    onClick={handleBoldClick}
                    className="editor__toolbar__btn"
                  />
                </Tooltip>
                <Tooltip title="Italic">
                  <Button
                    icon={<ItalicOutlined />}
                    shape="square"
                    onClick={handleItalicClick}
                    className="editor__toolbar__btn"
                  />
                </Tooltip>
                <Tooltip title="Numbered List">
                  <Button
                    icon={<OrderedListOutlined />}
                    shape="square"
                    onClick={handleOrderedListClick}
                    className="editor__toolbar__btn"
                  />
                </Tooltip>
                <Tooltip title="Bullet List">
                  <Button
                    icon={<UnorderedListOutlined />}
                    shape="square"
                    onClick={handleBulletListClick}
                    className="editor__toolbar__btn"
                  />
                </Tooltip>
                <Tooltip title="Link">
                  <Button
                    icon={<LinkOutlined />}
                    shape="square"
                    onClick={handleLinkClick}
                    className="editor__toolbar__btn"
                  />
                </Tooltip>
              </div>
            )}

            {isRawHtmlMode ? (
              <div style={{ marginTop: "8px", width: "100%" }}>
                <Input.TextArea
                  value={rawHtmlContent}
                  onChange={(e) => setRawHtmlContent(e.target.value)}
                  autoSize={{
                    minRows: 2,
                    maxRows: isMobile() ? 4 : 6,
                  }}
                  style={{
                    width: "100%",
                    maxHeight: isMobile() ? "120px" : "none",
                  }}
                  className="html-textarea-editor"
                />
                <div
                  style={{
                    marginBottom: "5px",
                    fontSize: "10px",
                    color: "#666",
                    display: isMobile() ? "none" : "block",
                  }}
                >
                  Tip: Use HTML tags for formatting (e.g.,
                  &lt;b&gt;bold&lt;/b&gt;, &lt;i&gt;italic&lt;/i&gt;)
                </div>
              </div>
            ) : (
              <EditorContent
                editor={editor}
                style={{ maxWidth: "600px", width: "100%" }}
                onInput={() => handleInputChange(editor.getText())}
              />
            )}

            <div style={{ flexGrow: 1 }}></div>
            <UploadButtons
              onMediaUpload={handleMediaUpload}
              clearFiles={clearFiles}
              setClearFiles={setClearFiles}
            />

            {isLinkInputVisible && !isRawHtmlMode && (
              <div className="editor__link-input">
                <input
                  type="text"
                  placeholder="Enter URL"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                />
                <button onClick={handleLinkSubmit}> Add </button>
              </div>
            )}

            {linkPreview && (
              <Card
                style={{ marginTop: "10px" }}
                cover={
                  linkPreview.images && linkPreview.images.length > 0 ? (
                    <img src={linkPreview.images[0]} alt={linkPreview.title} />
                  ) : null
                }
              >
                <Card.Meta
                  title={linkPreview.title}
                  description={linkPreview.description}
                />
                <a
                  href={linkPreview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {linkPreview.url}
                </a>
              </Card>
            )}
          </div>
        </Col>
        <Col
          flex="45px"
          style={{ alignContent: "center", paddingBottom: "17px" }}
        >
          <Button
            title="Schedule message (You must select an available time in Italy)"
            size="large"
            icon={<ScheduleOutlined className="editor__schedule-icon" />}
            className="editor__schedule-btn"
            onClick={() => setShowScheduler(!showScheduler)}
            style={{ marginRight: 8 }}
          />

          {/* Panel de programación - Versión modal para móvil */}
          {showScheduler && isMobile() ? (
            <Modal
              title="Schedule Message"
              open={showScheduler}
              onOk={handleScheduleSubmit}
              onCancel={() => setShowScheduler(false)}
              okText="Schedule"
              cancelText="Cancel"
              confirmLoading={isScheduling}
            >
              <input
                type="datetime-local"
                value={scheduledDateTime}
                onChange={(e) => setScheduledDateTime(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                aria-label="Select date and time for scheduled message"
                style={{ width: "97%", padding: "8px" }}
              />
            </Modal>
          ) : showScheduler ? (
            <div className="editor__scheduler">
              <input
                type="datetime-local"
                value={scheduledDateTime}
                onChange={(e) => setScheduledDateTime(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                aria-label="Select date and time for scheduled message"
                style={{ width: "95%" }}
              />
              <Button
                type="primary"
                size="small"
                onClick={handleScheduleSubmit}
                loading={isScheduling}
              >
                Schedule
              </Button>
              <Button
                size="small"
                onClick={() => {
                  setShowScheduler(false);
                  setScheduledDateTime("");
                }}
                disabled={isScheduling}
              >
                Cancel
              </Button>
            </div>
          ) : null}

          <Tooltip title="Send">
            <Button
              shape="circle"
              size="large"
              icon={<SendOutlined className="editor__send-btn--icon" />}
              className="editor__send-btn"
              onClick={sendMessage}
              disabled={
                isScheduling || (isRawHtmlMode && !rawHtmlContent.trim())
              }
            />
          </Tooltip>
        </Col>
      </Row>
    </>
  );
};

export default InputEditor;
