/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Drawer, Input, Button, Upload, Row, Col, message, Select } from "antd";
import Icon, { UploadOutlined } from "@ant-design/icons";
import axios from "axios";
import { API_ROUTES } from "../../config/apiEndpoints";
import "./NewChat.css";
import { jwtDecode } from "jwt-decode";

const { Dragger } = Upload;

const LinkIcon = (props) => {
  return (
    <Icon
      component={() => {
        return (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M8 12H16"
              stroke="#A3ACB3"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9 8H6C3.79086 8 2 9.79086 2 12C2 14.2091 3.79086 16 6 16H9"
              stroke="#A3ACB3"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M15 8H18C20.2091 8 22 9.79086 22 12C22 14.2091 20.2091 16 18 16H15"
              stroke="#A3ACB3"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      }}
      {...props}
    />
  );
};

const NewChat = ({ open, setOpen, containerId, onCreateChannel }) => {
  const [container, setContainer] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [selectOpen, setSelectOpen] = useState(false);
  const [uploadedImage, setUploadedImage] = useState("");
  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [enlace, setEnlace] = useState("");
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);

  const uploadProps = {
    name: "file",
    multiple: false,
    fileList,
    onChange: ({ fileList }) => setFileList(fileList.slice(-1)),
    beforeUpload: (file) => {
      const isImage = file.type.startsWith("image/");
      if (!isImage) {
        message.error("Only images are allowed");
        return Upload.LIST_IGNORE;
      }

      const isLt2M = file.size / 1024 / 1024 < 2; // 2MB
      if (!isLt2M) {
        message.error("The image must be less than 2MB.");
        return Upload.LIST_IGNORE;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
      };
      reader.readAsDataURL(file);

      return true;
    },
    onDrop(e) {
      console.log("Dropped files", e.dataTransfer.files);
    },
  };

  useEffect(() => {
    setContainer(document.getElementById(containerId));
  }, [containerId]);

  useEffect(() => {
    setContainer(document.getElementById(containerId));
  }, [containerId]);

  const fetchCollaborators = async (userHasPermission) => {
  
    try {
      if (!userHasPermission) {
        setData([]);
        return;
      }

      const token = localStorage.getItem("token");
      const response = await axios.get(API_ROUTES.GET_ALL_COLLABS, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: { limit: 500 } 
      });
     

      const activeCollaborators = response.data.data.users.filter(
        (user) => user.status === "active" && user.role === "Publisher"
      );

    
      setData(Array.isArray(activeCollaborators) ? activeCollaborators : []);
     
    } catch (error) {
      console.error("Error retrieving the list of collaborators:", error);
      if (error.response?.status === 500) {
        message.error("You don't have permission to view collaborators");
      } else {
        message.error("Error retrieving the list of collaborators");
      }
      setData([]);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && open) {
      const decodedToken = jwtDecode(token);
      const permission =
        decodedToken.role === "Admin" || decodedToken.role === "Superadmin";
      setHasPermission(permission);

      if (permission) {
        fetchCollaborators(permission);
      } else {
        setData([]);
      }
    }
  }, [open]);

  const handleUserSelect = (value) => {
    setSelectedUsers(value);
    setSelectOpen(false);
  };

  const validateUrl = (url) => {
    
    const pattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z]{2,})([/\w .-]*)*\/?$/i;
    return pattern.test(url);
  };
  const handleCreateGroup = async () => {
  
  if (!groupName.trim() || fileList.length === 0 || !description.trim()) {
    message.error("Please fill in all the fields before creating the channel.");
    return;
  }

 
  if (description.length > 100) {
    message.error("Description must be at most 100 characters long.");
    return;
  }

  if (groupName.length > 50) {
    message.error("Channel name must be at most 50 characters long.");
    return;
  }

  if (enlace && !validateUrl(enlace)) {
    message.error("Please enter a valid URL (e.g., https://example.com)");
    return;
  }
    setIsLoading(true);

    const formData = new FormData();
    formData.append("name", groupName);
    formData.append("description", description);
    formData.append("link", enlace);
    formData.append("usersId", JSON.stringify(selectedUsers));
    formData.append("image", fileList[0].originFileObj);

    

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(API_ROUTES.CREATE_GROUP_URL, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 200 || response.status === 201) {
        onCreateChannel();
        setUploadedImage("");
        setFileList([]);
        setSelectedUsers([]);
        setGroupName("");
        setDescription("");
        setEnlace("");
        setOpen(false);
      }
    } catch (error) {
      message.error(`Server error: ${error.response}`);
      console.error("Error creating channel:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      const drawer = document.querySelector(".newchat__drawer");
      const container = document.getElementById(containerId);
      const selectDropdown = document.querySelector(".ant-select-dropdown");

      if (
        open &&
        container &&
        drawer &&
        !container.contains(event.target) &&
        !drawer.contains(event.target) &&
        !selectDropdown?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [open, containerId, setOpen]);

  return (
    <Drawer
      title={
        <span
          style={{
            color: "#2c2c2c",
            fontSize: "20px",
            lineHeight: "32px",
            fontWeight: 600,
            fontFamily: "Plus Jakarta Sans",
          }}
        ></span>
      }
      width={400}
      open={open}
      getContainer={container}
      onClose={() => setOpen(false)}
      rootClassName="newchat__drawer"
      rootStyle={{ position: "absolute", top: 0 }}
    >
      <Row className="newchat__upload">
        <Col className="newchat__col--fullWidth">
          <b className="newchat__text">Image</b>
          <Dragger {...uploadProps}>
            {fileList.length > 0 ? (
              <img
                src={uploadedImage}
                alt="Preview"
                style={{
                  width: "10vw",
                  height: "auto",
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
                <p className="newchat__upload--text">Upload</p>
                <p className="newchat__upload--icon">
                  <UploadOutlined />
                </p>
              </div>
            )}
          </Dragger>
        </Col>
      </Row>

      <b className="newchat__text">Name</b>
<Input
  size="large"
  variant="filled"
  className="newchat__input"
  placeholder="Channel name"
  value={groupName}
  onChange={(e) => setGroupName(e.target.value)}
  maxLength={50}
/>
<div style={{ 
  textAlign: 'right', 
  color: groupName.length > 50 ? 'red' : 'inherit',
  fontSize: '12px',
  marginBottom: '16px'
}}>
  {groupName.length}/50 characters
</div>

<b className="newchat__text">Description</b>
<Input.TextArea
  size="large"
  variant="filled"
  className="newchat__input"
  placeholder="Enter description..."
  value={description}
  onChange={(e) => setDescription(e.target.value)}
  maxLength={100} 
/>
<div style={{ 
  textAlign: 'right', 
  color: description.length > 100 ? 'red' : 'inherit',
  fontSize: '12px'
}}>
  {description.length}/100 characters
</div>
      <b className="newchat__text">Collaborators</b>
      <Select
        mode="multiple"
        allowClear
        size="large"
        variant="filled"
        showSearch
        className="newChat__select"
        placeholder="Select"
        filterOption={(input, option) =>
          option.label.toLowerCase().includes(input.toLowerCase())
        }
        options={
          Array.isArray(data)
            ? data
                .filter(
                  (user) =>
                    user.status === "active" && user.role === "Publisher"
                )
                .map((user) => ({
                  label: `${user.firstName} ${user.lastName}`,
                  value: user.id,
                }))
            : []
        }
        onChange={handleUserSelect}
        value={selectedUsers}
        open={selectOpen}
        onDropdownVisibleChange={(open) => setSelectOpen(open)}
      />

      <b className="newchat__text">Link</b>
      <Input
        size="large"
        variant="filled"
        className="newchat__input"
        placeholder="Enter link..."
        value={enlace}
        onChange={(e) => setEnlace(e.target.value)}
        suffix={<LinkIcon />}
      />
      <Button
        size="large"
        className="newchat__create-btn"
        onClick={handleCreateGroup}
        loading={isLoading}
        disabled={isLoading || !groupName.trim() || !description.trim() || fileList.length === 0 || description.length > 100 || groupName.length > 50}
      >
        Create
      </Button>
    </Drawer>
  );
};

export default NewChat;
