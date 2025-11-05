/* eslint-disable no-unused-vars */
import axios from "axios";
import { useEffect, useState } from "react";
import {
  Drawer,
  Input,
  Button,
  Upload,
  Row,
  Col,
  message,
  Select,
  Tag,
  Spin,
} from "antd";
import { UploadOutlined, LinkOutlined, CloseOutlined } from "@ant-design/icons";
import "./EditChatForm.css";
import { API_ROUTES } from "../../../config/apiEndpoints";
import PropTypes from "prop-types";
import { useQueryClient } from "@tanstack/react-query";

const { Dragger } = Upload;

const EditChatForm = ({
  open,
  setOpen,
  containerId,
  chatData,
  onUpdateGroup,
}) => {
  const [container, setContainer] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [uploadedImage, setUploadedImage] = useState("");
  const [previewImage, setPreviewImage] = useState("");
  const [groupName, setGroupName] = useState(chatData?.name || "");
  const [description, setDescription] = useState(chatData?.description || "");
  const [enlace, setEnlace] = useState(chatData?.link || "");
  const [selectedUsers, setSelectedUsers] = useState(
    chatData?.users?.map((user) => user.userId) || []
  );
  const [groupId, setGroupId] = useState(chatData?.id || "");
  const [data, setData] = useState([]);
  const [channelUsers, setChannelUsers] = useState([]);

  const [selectOpen, setSelectOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const queryClient = useQueryClient();
  // Inicializar fileList y uploadedImage con la imagen existente
  useEffect(() => {
    if (chatData?.image?.url) {
      setPreviewImage(chatData.image.url);
      setFileList([
        {
          uid: "-1",
          name: "channel-image",
          status: "done",
          url: chatData.image.url,
        },
      ]);
    } else {
      setFileList([]); // Asegurar que siempre sea array
    }
  }, [chatData]);

  useEffect(() => {
    if (chatData?.id) {
      setGroupId(chatData.id);
      fetchUsersByChannel(chatData.id);
    }
  }, [chatData?.id]);

  const uploadProps = {
    name: "file",
    multiple: false,
    fileList: fileList, // Usar fileList directamente
    onChange: ({ fileList: newFileList }) => {
      const latestFile = newFileList.slice(-1);
      setFileList(latestFile);

      if (latestFile[0]?.originFileObj) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreviewImage(e.target.result);
        };
        reader.readAsDataURL(latestFile[0].originFileObj);
      } else {
        setPreviewImage(chatData?.image?.url || "");
      }
    },
    beforeUpload: (file) => {
      const isImage = file.type.startsWith("image/");
      if (!isImage) {
        message.error("Only images are allowed");
        return Upload.LIST_IGNORE;
      }
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!isLt2M) {
        message.error("The image must be less than 2MB.");
        return Upload.LIST_IGNORE;
      }
      return false;
    },
    onRemove: () => {
      setFileList([]);
      setPreviewImage(chatData?.image?.url || "");
    },
    accept: "image/*", // Añadir para mayor claridad
  };
  // Cargar el contenedor del Drawer
  useEffect(() => {
    setContainer(document.getElementById(containerId));
  }, [containerId]);

  // Cargar la lista de colaboradores desde la API
  const fetchCollaborators = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(API_ROUTES.GET_ALL_COLLABS, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: { limit: 500 },
      });

      if (Array.isArray(response.data.data.users)) {
        // Filtrar usuarios por rol "Publisher" y estado "active"
        const filteredUsers = response.data.data.users.filter(
          (user) => user.role === "Publisher" && user.status === "active"
        );

        // Eliminar duplicados basados en el ID del usuario
        const uniqueUsers = filteredUsers.filter(
          (user, index, self) =>
            index === self.findIndex((u) => u.id === user.id)
        );
        setData(uniqueUsers);
        
      } else {
        message.error("Response error. Please try again.");
      }
    } catch (error) {
      message.error("Error fetching collaborators. Please try again.");
    }
  };

  // Obtener los usuarios asociados al canal
  const fetchUsersByChannel = async (channelId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_ROUTES.GET_USERS_BY_CHANNEL}/${channelId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: { limit: 500 },
        }
      );
      if (response.data && Array.isArray(response.data.data)) {
        // Eliminar duplicados usando un Set
        const uniqueUsers = Array.from(
          new Set(response.data.data.map((user) => user.user_id))
        ).map((userId) => {
          const user = response.data.data.find((u) => u.user_id === userId);
          return {
            id: user.user_id,
            firstName: user.user_firstName,
            lastName: user.user_lastName,
            email: user.user_email,
            role: user.user_role,
          };
        });

        setChannelUsers(uniqueUsers); // Guardar usuarios únicos en el estado
        setSelectedUsers(uniqueUsers.map((user) => user.id)); // Actualizar selectedUsers
      }
    } catch (error) {
      message.error("Error fetching channel users. Please try again.");
    }
  };

  // Cargar los colaboradores al montar el componente
  useEffect(() => {
    fetchCollaborators();
  }, []);

  // Manejar la selección de usuarios
  const handleUserSelect = (value) => {
    const uniqueUsers = [...new Set(value)]; // Eliminar duplicados
    setSelectedUsers(uniqueUsers);
    setSelectOpen(false);
  };

  // Filtrar los usuarios disponibles (no seleccionados)
  const availableUsers = data.filter(
    (user) => !selectedUsers.includes(user.id)
  );

  const validateUrl = (url) => {
    const pattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z]{2,})([/\w .-]*)*\/?$/i;
    return pattern.test(url);
  };

  const handleEditGroup = async () => {
    if (!groupName.trim()) {
      message.error("Channel name is required");
      return;
    }

    if (description.length > 100) {
      message.error("Description must be at most 100 characters long");
      return;
    }

    if (groupName.length > 50) {
      message.error("Channel name must be at most 50 characters long");
      return;
    }

    // Validación del enlace (si se ha ingresado uno)
    if (enlace && !validateUrl(enlace)) {
      message.error("Please enter a valid URL (e.g., https://example.com)");
      return;
    }
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      // 1. Calcular usuarios a agregar y eliminar
      const currentUsers = channelUsers.map((user) => user.id);
      const usersToAdd = selectedUsers.filter(
        (userId) => !currentUsers.includes(userId)
      );
      const usersToRemove = currentUsers.filter(
        (userId) => !selectedUsers.includes(userId)
      );

      // 2. Actualizar los datos del canal (excepto los usuarios)
      const formData = new FormData();
      if (groupName !== chatData.name) formData.append("name", groupName);
      if (description !== chatData.description)
        formData.append("description", description);
      if (enlace !== chatData.link) formData.append("enlace", enlace);
      if (fileList.length > 0 && fileList[0].originFileObj) {
        formData.append("image", fileList[0].originFileObj);
      }

      const updateChannelResponse = await axios.patch(
        `${API_ROUTES.EDIT_GROUP_URL}/${groupId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (
        updateChannelResponse.status === 200 ||
        updateChannelResponse.status === 201
      ) {
        message.success("Channel updated successfully.");
      }

      // 3. Actualizar los usuarios del canal
      if (usersToAdd.length > 0 || usersToRemove.length > 0) {
        const updateUsersResponse = await axios.patch(
          `${API_ROUTES.UPDATE_USERS_CHANNEL}/${groupId}`,
          { usersToAdd, usersToRemove },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (updateUsersResponse.status === 200) {
          message.success("Users updated successfully.");
        }
      }

      // 4. Obtener los datos actualizados del canal
      const getResponse = await axios.get(
        `${API_ROUTES.EDIT_GROUP_URL}/${groupId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (getResponse.status === 200) {
        onUpdateGroup(getResponse.data.data); // Actualizar el estado global
        queryClient.invalidateQueries({ queryKey: ["channels"] }); // Invalida la query 'channels'
        setOpen(false);
      }
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Error updating channel. Please try again."
      );
      console.error("Error updating channel:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      title="Edit Channel"
      placement="right"
      width={400}
      open={open}
      getContainer={container}
      onClose={() => setOpen(false)}
      rootClassName="editchat__drawer"
      rootStyle={{ position: "absolute", top: 0 }}
    >
      <Row className="editchat__upload">
        <Col className="editchat__col--fullWidth">
          <b className="editchat__text">Image</b>
          <Dragger
            {...uploadProps}
            style={{
              maxHeight: "140px",
              height: "140px",
              width: "auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {previewImage ? (
              <img
                src={previewImage}
                alt="Preview"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: "8px",
                }}
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                }}
              >
                <p className="editchat__upload--text">Upload</p>
                <p className="editchat__upload--icon">
                  <UploadOutlined />
                </p>
              </div>
            )}
          </Dragger>
        </Col>
      </Row>

      <b className="editchat__text">Name</b>
      <Input
        size="large"
        className="editchat__input"
        placeholder="Channel name"
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
      />
      <div
        style={{
          textAlign: "right",
          color: groupName.length > 50 ? "red" : "inherit",
          fontSize: "12px",
          marginBottom: "16px",
        }}
      >
        {groupName.length}/50
      </div>

      <b className="editchat__text">Description</b>
      <Input.TextArea
        size="large"
        className="editchat__input"
        placeholder="Write a description..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div
        style={{
          textAlign: "right",
          color: description.length > 100 ? "red" : "inherit",
          fontSize: "12px",
          marginBottom: "16px",
        }}
      >
        {description.length}/100
      </div>

      <b className="editchat__text">Collaborators</b>

      <div style={{ marginBottom: 16 }}>
        {selectedUsers.map((userId, index) => {
          const user = data.find((u) => u.id === userId);

          return (
            <Tag
              key={`${userId}-${index}`}
              closable
              onClose={() => {
                // Actualizar el estado selectedUsers al eliminar un usuario
                setSelectedUsers((prevUsers) =>
                  prevUsers.filter((id) => id !== userId)
                );
              }}
              closeIcon={<CloseOutlined />}
              style={{ marginBottom: 8 }}
            >
              {user ? `${user.firstName} ${user.lastName}` : "Unknown User"}
            </Tag>
          );
        })}
      </div>

      <Select
  mode="multiple"
  allowClear
  size="large"
  showSearch
  className="editChat__select"
  placeholder="Select collaborators"
  filterOption={(input, option) =>
    option.label.toLowerCase().includes(input.toLowerCase())
  }
  options={availableUsers.map((user) => ({
    key: user.id,
    label: `${user.firstName} ${user.lastName}`,
    value: user.id,
  }))}
  onChange={handleUserSelect}
  open={selectOpen}
  onDropdownVisibleChange={(open) => setSelectOpen(open)}
  value={selectedUsers}
  maxTagCount={0} 
  maxTagPlaceholder={() =>
    selectedUsers.length > 0 ? 'Add more collaborators' : null
  }
/>


      <b className="editchat__text">Link</b>
      <Input
        size="large"
        className="editchat__input"
        placeholder="Enter link"
        value={enlace}
        onChange={(e) => setEnlace(e.target.value)}
        suffix={<LinkOutlined />}
      />
      <Button
        type="primary"
        size="large"
        disabled={loading}
        className="editchat__edit-btn"
        onClick={handleEditGroup}
      >
        {loading ? (
          <Spin size="small" style={{ color: "#19541f" }} />
        ) : (
          "Save changes"
        )}
      </Button>
    </Drawer>
  );
};

export default EditChatForm;

EditChatForm.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  containerId: PropTypes.string.isRequired,
  chatData: PropTypes.shape({
    image: PropTypes.shape({
      url: PropTypes.string,
    }),
    name: PropTypes.string,
    description: PropTypes.string,
    users: PropTypes.arrayOf(PropTypes.object),
    id: PropTypes.number.isRequired,
    link: PropTypes.string,
  }).isRequired,
  onUpdateGroup: PropTypes.func.isRequired,
};
