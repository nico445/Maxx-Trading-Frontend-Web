/* eslint-disable react/prop-types */
/* eslint-disable no-useless-escape */

import { useState } from "react";
import {
  DatePicker,
  Row,
  Col,
  Input,
  message,
  Upload,
  Button,
  TimePicker,
  Tooltip,
} from "antd";
import { UploadOutlined, LeftOutlined } from "@ant-design/icons";
import {
  ListIcon,
  BoldIcon,
  ItalicIcon,
  AlignLeftIcon,
  AlignCenterIcon,
  AlignRightIcon,
  CalendarIcon,
} from "./Icons.jsx";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import "./NewAd.css";
import { API_ROUTES } from "../../config/apiEndpoints";
import Placeholder from "@tiptap/extension-placeholder";
//import { useMutation, useQueryClient } from "@tanstack/react-query";

const { Dragger } = Upload;

const NewAd = ({ setNewAds, onAdCreated }) => {
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [link, setLink] = useState("");
  const [fileList, setFileList] = useState([]);
  const [loading, setLoading] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right"],
        defaultAlignment: "left",
        autoFocus: true,
      }),

      Placeholder.configure({
        placeholder: "Write a description...",
      }),
    ],
    editorProps: {
      attributes: {
        class: "proseMirror-editor",
      },
      handleKeyDown: (view, event) => {
        if (event.key === "Enter" && !event.shiftKey) {
          editor.commands.setHardBreak();
          return true;
        }
        return false;
      },
    },
    content: value,
    onUpdate: ({ editor }) => {
      setValue(editor.getHTML());
    },
  });

  const isValidUrl = (url) => {
    const pattern =
     /^(https?:\/\/)?([\da-z.-]+)\.([a-z]{2,})([/\w .-]*)*\/?$/i;
    return pattern.test(url);
  };

  const validateForm = () => {
    if (
      !title.trim() ||
      !value.trim() ||
      !link.trim() ||
      !startDate ||
      !startTime ||
      !endDate ||
      !endTime ||
      fileList.length === 0
    ) {
      message.error("Please, fill in all the fields.");
      return false;
    }
    if (!isValidUrl(link)) {
      message.error("Please, enter a valid URL.");
      return false;
    }
    if (startDate.isAfter(endDate)) {
      message.error("The start date cannot be later than the end date.");
      return false;
    }
    if (startDate.isSame(endDate, "day") && startTime.isAfter(endTime)) {
      message.error("The start time cannot be later than the end time.");
      return false;
    }
    return true;
  };

  // Mutación para crear un nuevo anuncio
  // const createAdMutation = useMutation({
  //   mutationFn: async (formData) => {
  //     console.log("🚀 Iniciando solicitud a la API...");

  //     const token = localStorage.getItem("token");

  //     try {
  //       console.log("📡 Enviando datos:", formData);

  //       const response = await axios.post(
  //         API_ROUTES.GET_ALL_ADS_AND_CREATE,
  //         formData,
  //         {
  //           headers: {
  //             "Content-Type": "multipart/form-data",
  //             Authorization: `Bearer ${token}`,
  //           },
  //         }
  //       );

  //       console.log("✅ Respuesta recibida:", response);
  //       return response.data.data;
  //     } catch (error) {
  //       console.error("❌ Error en axios.post:", error);
  //       throw error;
  //     }
  //   },

  //   onSuccess: async () => {
  //     await queryClient.invalidateQueries({ queryKey: ["ads"] });
  //     onAdCreated();
  //     message.success("Anuncio creado exitosamente!");
  //   },
  //   onError: (error) => {
  //     if (error.response) {
  //       console.error("Respuesta del servidor:", error.response.data);
  //       message.error(`Error: ${error.response.data.message}`);
  //     } else if (error.request) {
  //       console.error("No se recibió respuesta del servidor:", error.request);
  //       message.error("Error de red. Por favor, verifica tu conexión.");
  //     } else {
  //       console.error("Error inesperado:", error.message);
  //       message.error("Error inesperado. Inténtalo de nuevo.");
  //     }
  //   },
  //   onSettled: () => {
  //     setLoading(false); // Asegura que el loading se desactive SIEMPRE
  //     handleReset();
  //   },
  // });

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
  };

  const handleBeginningDate = (date) => {
    setStartDate(date);
    if (endDate && date && date.isAfter(endDate)) {
      setEndDate(null);
    }
  };

  const handleEndDate = (date) => {
    setEndDate(date);
  };

  const handleLinkChange = (e) => {
    setLink(e.target.value);
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);

    const token = localStorage.getItem("token");

    const formDataObject = new FormData();

    formDataObject.append("title", title);
    formDataObject.append("description", value);
    formDataObject.append("redirectUrl", link);

    // Enviar startDate y startTime por separado
    formDataObject.append("startDate", startDate.toISOString().split("T")[0]);
    formDataObject.append("startTime", startTime.format("HH:mm"));

    //   // Enviar endDate y endTime por separado
    formDataObject.append("endDate", endDate.toISOString().split("T")[0]);
    formDataObject.append("endTime", endTime.format("HH:mm"));

    formDataObject.append("image", fileList[0].originFileObj);
  //   console.log("Contenido del FormData:");
  // for (const [key, value] of formDataObject.entries()) {
  //   console.log(`${key}:`, value);
  // }


    try {
      const response = await fetch(API_ROUTES.GET_ALL_ADS_AND_CREATE, {
        method: "POST",
        body: formDataObject,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        message.success("Ad created successfully!");
        onAdCreated();
        handleReset();
      } else {
        message.error(`Error: ${data.message}`);
      }
    } catch (error) {
      message.error("Error saving ad:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setLoading(false);
    setTitle("");
    setValue("");
    setLink("");
    setStartDate(null);
    setStartTime(null);
    setEndDate(null);
    setEndTime(null);
    setFileList([]);
    editor.commands.setContent("");
  };

  const uploadProps = {
    name: "file",
    multiple: false,
    fileList,
    onChange: ({ fileList }) => setFileList(fileList),
    beforeUpload: (file) => {
      const isImage = file.type.startsWith("image/");
      if (!isImage) {
        message.error("Images only.");
        return false;
      }
      const isLt2M = file.size / 1024 / 1024 < 2; // 2MB
      if (!isLt2M) {
        message.error("The image must be less than 2MB.");
        return false;
      }
      return true;
    },
    onDrop(e) {
      console.log("Dropped files", e.dataTransfer.files);
    },
  };

  return (
    <>
      <Row className="newAd__main-container">
        <Col className="newAd__main-col">
          <Row className="newAd__back-btn">
            <Button
              onClick={() => setNewAds(false)}
              type="text"
              icon={<LeftOutlined />}
            ></Button>
            <p> Create new ad </p>
          </Row>
          <Row className="newAd__title">
            <p className="newAd__text">Title</p>
            <Input
              size="large"
              variant="filled"
              value={title}
              onChange={handleTitleChange}
              placeholder="Enter the title of the ad..."
            />
          </Row>
          <Row className="newAd__description">
            <Col className="newAd__col--fullWidth">
              <p className="newAd__text">Description</p>
              <div
                className="newAd__description--toolbar"
                onMouseEnter={() => editor?.commands.focus()}
              >
                <Button
                  icon={<ListIcon />}
                  type="text"
                  onClick={(e) => {
                    e.preventDefault();
                    editor.chain().focus().toggleBulletList().run();
                  }}
                  className={editor?.isActive("bulletList") ? "is-active" : ""}
                />
                <Button
                  icon={<BoldIcon />}
                  type="text"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    editor.chain().focus().toggleBold().run();
                  }}
                  className={editor?.isActive("bold") ? "is-active" : ""}
                />
                <Button
                  icon={<ItalicIcon />}
                  type="text"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    editor.chain().focus().toggleItalic().run();
                  }}
                  className={editor?.isActive("italic") ? "is-active" : ""}
                />
                <Button
                  icon={<AlignLeftIcon />}
                  type="text"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    editor.chain().focus().setTextAlign("left").run();
                  }}
                  className={
                    editor?.isActive({ textAlign: "left" }) ? "is-active" : ""
                  }
                />

                <Button
                  icon={<AlignCenterIcon />}
                  type="text"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    editor.chain().focus().setTextAlign("center").run();
                  }}
                  className={
                    editor?.isActive({ textAlign: "center" }) ? "is-active" : ""
                  }
                />

                <Button
                  icon={<AlignRightIcon />}
                  type="text"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    editor.chain().focus().setTextAlign("right").run();
                  }}
                  className={
                    editor?.isActive({ textAlign: "right" }) ? "is-active" : ""
                  }
                />
              </div>

              <div className="newAd__description--input-container">
                <EditorContent
                  editor={editor}
                  className="newAd__description--input"
                />
              </div>
            </Col>
          </Row>

          <Row className="newAd__link">
            <p className="newAd__text">Link</p>
            <Input
              size="large"
              variant="filled"
              value={link}
              onChange={handleLinkChange}
              placeholder="Enter the link..."
            />
          </Row>
          <Row className="newAd__date-row">
            <Col className="newAd__date-col">
              <p className="newAd__text">Start date</p>
              <Tooltip title="You must select an available date and time in Italy">
                <DatePicker
                  size="large"
                  variant="filled"
                  value={startDate}
                  suffixIcon={<CalendarIcon />}
                  onChange={handleBeginningDate}
                  className="newAd__date-col--input"
                  disabledDate={(current) =>
                    current && current < new Date().setHours(0, 0, 0, 0)
                  }
                />
              </Tooltip>
              <TimePicker
                size="large"
                variant="filled"
                value={startTime}
                onChange={setStartTime}
                format="HH:mm"
                placeholder="Start time"
                className="newAd__date-col--input"
              />
            </Col>
            <Col className="newAd__date-col">
              <p className="newAd__text">End date</p>
              <DatePicker
                size="large"
                variant="filled"
                value={endDate}
                suffixIcon={<CalendarIcon />}
                onChange={handleEndDate}
                className="newAd__date-col--input"
                disabledDate={(current) =>
                  startDate && current.isBefore(startDate, "day")
                }
              />
              <TimePicker
                size="large"
                variant="filled"
                value={endTime}
                onChange={setEndTime}
                format="HH:mm"
                placeholder="End time"
                className="newAd__date-col--input"
              />
            </Col>
          </Row>
          <Row className="newAd__upload">
            <Col className="newAd__col--fullWidth">
              <p className="newAd__text">Images</p>
              <Dragger {...uploadProps}>
                {fileList.length > 0 ? (
                  <img
                    src={URL.createObjectURL(fileList[0].originFileObj)}
                    alt="preview"
                    style={{
                      width: "100%",
                      height: "145px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                ) : (
                  <>
                    <p className="newAd__upload--text">Upload an image</p>
                    <p className="newAd__upload--icon">
                      <UploadOutlined />
                    </p>
                  </>
                )}
              </Dragger>
            </Col>
          </Row>
          <Row>
            <Button
              onClick={handleSave}
              size="large"
              className="newAd__save-btn"
              loading={loading}
              disabled={loading}
            >
              {loading ? "Creating ad..." : "Save ad"}
            </Button>
            <Button
              onClick={() => {
                handleReset();
                setNewAds(false);
              }}
              size="large"
              className="newAd__cancel-btn"
            >
              Cancel
            </Button>
          </Row>
        </Col>
      </Row>
    </>
  );
};

export default NewAd;
