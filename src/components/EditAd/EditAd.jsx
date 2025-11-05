/* eslint-disable no-useless-escape */
/* eslint-disable react/prop-types */
import { useState } from "react";
import axios from "axios";
import {
  DatePicker,
  Row,
  Col,
  Input,
  message,
  Upload,
  Button,
  TimePicker,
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
} from "../NewAd/Icons.jsx";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import "../NewAd/NewAd.css";
import { API_ROUTES } from "../../config/apiEndpoints";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import moment from "moment";

const { Dragger } = Upload;

const EditAd = ({ ad, onAdUpdated }) => {
  const [title, setTitle] = useState(ad.title || "");
  const [value, setValue] = useState(ad.description || "");
  const [startDate, setStartDate] = useState(
    ad.startDateTime ? moment(ad.startDateTime) : null
  );
  const [startTime, setStartTime] = useState(
    ad.startDateTime ? moment(ad.startDateTime) : null
  );
  const [endDate, setEndDate] = useState(
    ad.endDateTime ? moment(ad.endDateTime) : null
  );
  const [endTime, setEndTime] = useState(
    ad.endDateTime ? moment(ad.endDateTime) : null
  );
  const [link, setLink] = useState(ad.redirectUrl || "");
  const [fileList, setFileList] = useState([]);
  const [loading, setLoading] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({
        types: ["paragraph"],
      }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      setValue(editor.getHTML());
    },
  });

  const queryClient = useQueryClient();


  const isValidUrl = (url) => {
    const pattern =
      /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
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
      !endTime
    ) {
      message.error("Please, fill in all the fields.");
      return false;
    }
    if (!isValidUrl(link)) {
      message.error("Please, enter a valid URL.");
      return false;
    }
  
    // Combinar fecha y hora en un solo objeto moment
    const startDateTime = moment(`${startDate.format("YYYY-MM-DD")}T${startTime.format("HH:mm")}`);
    const endDateTime = moment(`${endDate.format("YYYY-MM-DD")}T${endTime.format("HH:mm")}`);
  
    // Validar que la fecha y hora de inicio no sean posteriores a la fecha y hora de fin
    if (startDateTime.isAfter(endDateTime)) {
      message.error("The start date and time cannot be later than the end date and time.");
      return false;
    }
  
    return true;
  };

  // Función para obtener los campos modificados
  const getChangedFields = () => {
    const changedFields = {};
  
    if (title !== ad.title) changedFields.title = title;
    if (value !== ad.description) changedFields.description = value;
    if (link !== ad.redirectUrl) changedFields.redirectUrl = link;
  
    // Combinar startDate y startTime en startDateTime
    if (startDate && startTime) {
      const newStartDateTime = moment(
        `${startDate.toISOString().split("T")[0]}T${startTime.format("HH:mm")}`
      );
      const initialStartDateTime = ad.startDateTime
        ? moment(ad.startDateTime)
        : null;
  
      if (!newStartDateTime.isSame(initialStartDateTime)) {
        changedFields.startDateTime = newStartDateTime.toISOString();
      }
    }
  
    // Combinar endDate y endTime en endDateTime
    if (endDate && endTime) {
      const newEndDateTime = moment(
        `${endDate.toISOString().split("T")[0]}T${endTime.format("HH:mm")}`
      );
      const initialEndDateTime = ad.endDateTime ? moment(ad.endDateTime) : null;
  
      if (!newEndDateTime.isSame(initialEndDateTime)) {
        changedFields.endDateTime = newEndDateTime.toISOString();
      }
    }
  
    // Si se ha subido una nueva imagen
    if (fileList.length > 0) {
      changedFields.image = fileList[0].originFileObj;
    }
  
    return changedFields;
  };
  // Mutación para actualizar el anuncio
  const updateAdMutation = useMutation({
    mutationFn: async (formData) => {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        `${API_ROUTES.UPDATE_AD}/${ad.id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ads"] });
      onAdUpdated();
      message.success("Ad updated successfully!");
    },
    onError: (error) => {
      if (error.response) {
        message.error(`Error: ${error.response.data.message}`);
      } else if (error.request) {
        message.error("Network error.");
      } else {
        message.error("Unexpected error. Please try again.");
      }
    },
  });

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
    const formData = new FormData();

    // Obtener solo los campos modificados
    const changedFields = getChangedFields();

    // Agregar los campos modificados al FormData
    for (const [key, value] of Object.entries(changedFields)) {
      formData.append(key, value);
      
    }


    try {
      await updateAdMutation.mutateAsync(formData);
    } catch (error) {
      console.error("Error updating ad:", error);
      message.error("Error updating ad:", error);
    } finally {
      setLoading(false);
    }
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
              onClick={() => onAdUpdated()}
              type="text"
              icon={<LeftOutlined />}
            ></Button>
            <p> Edit ad </p>
          </Row>
          <Row className="newAd__title">
            <p className="newAd__text">Title</p>
            <Input
              size="large"
              variant="filled"
              value={title}
              onChange={handleTitleChange}
              placeholder="Enter title..."
            />
          </Row>
          <Row className="newAd__description">
            <Col className="newAd__col--fullWidth">
              <p className="newAd__text">Description</p>
              <div className="newAd__description--toolbar">
                <Button
                  icon={<ListIcon />}
                  type="text"
                  onClick={() =>
                    editor.chain().focus().toggleBulletList().run()
                  }
                />
                <Button
                  icon={<BoldIcon />}
                  type="text"
                  onClick={() => editor.chain().focus().toggleBold().run()}
                />
                <Button
                  icon={<ItalicIcon />}
                  type="text"
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                />
                <Button
                  icon={<AlignLeftIcon />}
                  type="text"
                  onClick={() =>
                    editor.chain().focus().setTextAlign("left").run()
                  }
                />
                <Button
                  icon={<AlignCenterIcon />}
                  type="text"
                  onClick={() =>
                    editor.chain().focus().setTextAlign("center").run()
                  }
                />
                <Button
                  icon={<AlignRightIcon />}
                  type="text"
                  onClick={() =>
                    editor.chain().focus().setTextAlign("right").run()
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
              placeholder="Enter link..."
            />
          </Row>

          {/* Campos editables para fechas y horas */}
          <Row className="newAd__date-row">
            <Col className="newAd__date-col">
              <p className="newAd__text">Start date</p>
              <DatePicker
                size="large"
                variant="filled"
                suffixIcon={<CalendarIcon />}
                onChange={handleBeginningDate}
                value={startDate}
                className="newAd__date-col--input"
                disabledDate={(current) =>
                  current && current < new Date().setHours(0, 0, 0, 0)
                }
              />
              <TimePicker
                size="large"
                variant="filled"
                onChange={setStartTime}
                value={startTime}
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
                suffixIcon={<CalendarIcon />}
                onChange={handleEndDate}
                value={endDate}
                className="newAd__date-col--input"
                disabledDate={(current) =>
                  startDate && current.isBefore(startDate, "day")
                }
              />
              <TimePicker
                size="large"
                variant="filled"
                onChange={setEndTime}
                value={endTime}
                format="HH:mm"
                placeholder="End time"
                className="newAd__date-col--input"
              />
            </Col>
          </Row>

          <Row className="newAd__upload">
            <Col className="newAd__col--fullWidth">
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
                    <p className="newAd__upload--text">
                      <img
                        src={ad.image.url}
                        alt="upload-icon"
                        style={{
                          width: "100%",
                          height: "145px",
                          objectFit: "cover",
                          borderRadius: "8px",
                        }}
                      />{" "}
                      Upload image
                    </p>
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
            >
              {loading ? "Updating..." : "Save changes"}
            </Button>
            <Button
            onClick={() => onAdUpdated()}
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

export default EditAd;