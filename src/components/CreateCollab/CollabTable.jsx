/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { Button, Dropdown, Space, Table, Empty, Modal, message } from "antd";
import { EllipsisOutlined } from "@ant-design/icons";
import TablePagination from "../UserTable/helpers/TablePagination";
import "./CollabTable.css";
import CreateCollabModal from "./CreateCollabModal";
import "../UserTable/UserTable.css";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import { API_ROUTES } from "../../config/apiEndpoints";
import { useMediaQuery } from "react-responsive";

const CollabTable = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;
  const [userRole, setUserRole] = useState(null);
  const [collabs, setCollabs] = useState([]);
  const [totalCollabs, setTotalCollabs] = useState(0);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [currentUserId, setCurrentUserId] = useState(null);

  const isMobile = useMediaQuery({ maxWidth: 580 });
  const isTablet = useMediaQuery({ minWidth: 581, maxWidth: 1000 });

  const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [isChangePasswordModalVisible, setIsChangePasswordModalVisible] =
    useState(false);
  const [selectedUserForPasswordChange, setSelectedUserForPasswordChange] =
    useState(null);
  const [newPassword, setNewPassword] = useState("");

  const handleOpenChangePasswordModal = (user) => {
    setSelectedUserForPasswordChange(user);
    setNewPassword("");
    setIsChangePasswordModalVisible(true);
  };

  const handleCloseChangePasswordModal = () => {
    setIsPasswordModalVisible(false);
    setSelectedUser(null);
  };
  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      message.warning("Password must be at least 6 characters");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.patch(
        `${API_ROUTES.CHANGE_USER_PASSWORD}/${selectedUserForPasswordChange.id}/password`,
        { newPassword: newPassword },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      message.success("Password changed successfully");
      setIsChangePasswordModalVisible(false);
    } catch (error) {
      message.error("Error changing password");
      console.error("Error changing password:", error.response?.data);
      message.error("Error changing password");
      console.error(
        "Error changing password:",
        error.response?.data?.errors
      );
      const errors = error.response?.data?.errors;
      if (errors && Array.isArray(errors)) {
        errors.forEach((err) => {
          message.error(err.msg);
        });
      } else {
        message.error("Error changing password");
      }
      console.log("Body enviado:", { newPassword });
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decodedToken = jwtDecode(token);

      setUserRole(decodedToken.role);
      setCurrentUserId(decodedToken.id);
    }
  }, []);

  const columns = (userRole, handleToggleStatus) => {
    if (isMobile) {
      return [
        {
          title: "Collaborator",
          key: "collaborator",
          width: "60%",
          render: (record) => (
            <div style={{ padding: "8px 0" }}>
              <div
                style={{ fontWeight: 500, fontSize: "14px" }}
              >{`${record.firstName} ${record.lastName}`}</div>
              <div
                style={{
                  color: "#666",
                  fontSize: "12px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {record.email}
              </div>
              <div style={{ fontStyle: "italic", fontSize: "12px" }}>
                {record.role}
              </div>
            </div>
          ),
        },
        {
          title: "Status",
          dataIndex: "status",
          key: "status",
          render: (text) => (
            <span
              style={{
                color: text === "active" ? "green" : "red",
                fontWeight: 500,
              }}
            >
              {text.charAt(0).toUpperCase() + text.slice(1)}
            </span>
          ),
        },
        {
          title: "",
          key: "actions",
          width: "20%",
          render: (record) => (
            <Space size="small">
              {(userRole === "Admin" || userRole === "Superadmin") &&
                record.id !== currentUserId && (
                  <Dropdown
                    menu={{
                      items: [
                        {
                          key: "1",
                          label: (
                            <span
                              className="btn-eliminar"
                              onClick={() => handleToggleStatus(record.id)}
                            >
                              {record.status === "active"
                                ? "Deactivate"
                                : "Activate"}
                            </span>
                          ),

                          disabled: record.status === "deleted",
                        },
                        {
                          key: "2",
                          label: (
                            <span
                              className="btn-cambiar-password"
                              onClick={() =>
                                handleOpenChangePasswordModal(record)
                              }
                            >
                              Change Password
                            </span>
                          ),
                        },
                      ],
                    }}
                    trigger={["click"]}
                  >
                    <a onClick={(e) => e.preventDefault()}>
                      <EllipsisOutlined
                        style={{ fontSize: "16px", color: "#000000" }}
                      />
                    </a>
                  </Dropdown>
                )}
            </Space>
          ),
        },
      ];
    }

    if (isTablet) {
      return [
        {
          title: "Collaborator",
          key: "collaborator",
          width: "50%",
          render: (record) => (
            <div style={{ padding: "8px 0" }}>
              <div
                style={{ fontWeight: 500 }}
              >{`${record.firstName} ${record.lastName}`}</div>
              <div style={{ color: "#666", fontSize: "13px" }}>
                {record.email}
              </div>
              <div style={{ fontStyle: "italic", fontSize: "13px" }}>
                {record.role}
              </div>
            </div>
          ),
        },
        {
          title: "Status",
          dataIndex: "status",
          key: "status",
          render: (text) => (
            <span
              style={{
                color: text === "active" ? "green" : "red",
                fontWeight: 500,
              }}
            >
              {text.charAt(0).toUpperCase() + text.slice(1)}
            </span>
          ),
        },
        {
          title: "Actions",
          key: "actions",
          width: "20%",
          render: (record) => (
            <Space size="middle">
              {(userRole === "Admin" || userRole === "Superadmin") &&
                record.id !== currentUserId && (
                  <Dropdown
                    menu={{
                      items: [
                        {
                          key: "1",
                          label: (
                            <span
                              className="btn-eliminar"
                              onClick={() => handleToggleStatus(record.id)}
                            >
                              {record.status === "active"
                                ? "Deactivate"
                                : "Activate"}
                            </span>
                          ),

                          disabled: record.status === "deleted",
                        },
                        {
                          key: "2",
                          label: (
                            <span
                              className="btn-cambiar-password"
                              onClick={() =>
                                handleOpenChangePasswordModal(record)
                              }
                            >
                              Change Password
                            </span>
                          ),
                        },
                      ],
                    }}
                  >
                    <a>
                      <EllipsisOutlined
                        style={{ fontSize: "16px", color: "#000000" }}
                      />
                    </a>
                  </Dropdown>
                )}
            </Space>
          ),
        },
      ];
    }

    return [
      {
        title: "Name",
        dataIndex: "firstName",
        key: "name",
        width: 320,
        render: (text, record) => `${record.firstName} ${record.lastName}`,
      },
      {
        title: "Email",
        dataIndex: "email",
        key: "email",
        width: 320,
      },
      {
        title: "Role",
        dataIndex: "role",
        key: "role",
        width: 320,
      },
      {
        title: "Status",
        dataIndex: "status",
        key: "status",
        render: (text) => (
          <span
            style={{
              color: text === "active" ? "green" : "red",
              fontWeight: 500,
            }}
          >
            {text.charAt(0).toUpperCase() + text.slice(1)}
          </span>
        ),
      },
      {
        render: (record) => (
          <Space size="middle">
            {(userRole === "Admin" || userRole === "Superadmin") &&
              record.id !== currentUserId && (
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: "1",
                        label: (
                          <span
                            className="btn-eliminar"
                            onClick={() => handleToggleStatus(record.id)}
                          >
                            {record.status === "active"
                              ? "Deactivate"
                              : "Activate"}
                          </span>
                        ),

                        disabled: record.status === "deleted",
                      },
                      {
                        key: "2",
                        label: (
                          <span
                            className="btn-cambiar-password"
                            onClick={() =>
                              handleOpenChangePasswordModal(record)
                            }
                          >
                            Change Password
                          </span>
                        ),
                      },
                    ],
                  }}
                >
                  <a>
                    <EllipsisOutlined className="btn-action" />
                  </a>
                </Dropdown>
              )}
          </Space>
        ),
      },
    ];
  };

  const fetchCollabs = async (page = currentPage, limit = pageSize) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await axios.get(API_ROUTES.GET_ALL_COLLABS, {
        params: { page, limit },
        headers: { Authorization: `Bearer ${token}` },
      });

      setCollabs(response.data.data.users || []);
      setTotalPages(response.data.data.totalPages || 1);
      setCurrentPage(response.data.data.page || 1);
      setTotalCollabs(response.data.total || 0);
    } catch (error) {
      message.error("Error fetching collaborators:");
      setCollabs([]);
      setTotalCollabs(0);

      if (error.response && error.response.status === 401) {
        message.error("Unauthorized. Please log in again.");
      } else {
        message.error("Error fetching collaborators.");
      }
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decodedToken = jwtDecode(token);
      const userRole = decodedToken.role;

      if (userRole === "Admin" || userRole === "Superadmin") {
        fetchCollabs();
      }
    }
  }, []);

  const handleToggleStatus = async (userId) => {
    const user = collabs.find((collab) => collab.id === userId);
    const isActive = user.status === "active";

    Modal.confirm({
      title: `Are you sure you want to ${
        isActive ? "deactivate" : "activate"
      } this collaborator?`,
      content: `You are about to ${isActive ? "deactivate" : "activate"} ${
        user.firstName
      } ${user.lastName}.`,
      okText: `Yes, ${isActive ? "deactivate" : "activate"}`,
      okType: isActive ? "danger" : "primary",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const token = localStorage.getItem("token");
          if (!token) {
            message.error(
              "Authentication token not found. Please log in again."
            );
            return;
          }

          const newStatus = isActive ? "deleted" : "active";

          await axios.patch(
            `${API_ROUTES.DELETE_USER_URL}/${userId}`, // Cambialo si cambiaste la ruta
            { status: newStatus },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          const updatedCollabs = collabs.map((collab) =>
            collab.id === userId ? { ...collab, status: newStatus } : collab
          );
          setCollabs(updatedCollabs);

          message.success(
            `Collaborator ${user.firstName} ${user.lastName} ${
              newStatus === "deleted" ? "deactivated" : "activated"
            } successfully!`
          );
        } catch (error) {
          message.error("Error updating collaborator status.");
        }
      },
      onCancel: () => {
        message.info("Action canceled.");
      },
    });
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchCollabs(page, pageSize);
  };

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleCreateCollaborator = () => {
    fetchCollabs();
    setIsModalVisible(false);
  };

  return (
    <div className="tablecollab__main-container">
      <div className="table-container">
        <div className="title-container">
          <div className="title-and-button">
            <div className="title-tableCollab">Collaborators</div>
            {(userRole === "Admin" || userRole === "Superadmin") && (
              <Button className="btn-create-collab" onClick={showModal}>
                Create Collaborator
              </Button>
            )}
          </div>
        </div>

        {userRole === "Publisher" ? (
          <Empty
            description="You don't have permissions"
            style={{ marginTop: 20 }}
          />
        ) : Array.isArray(collabs) && collabs.length > 0 ? (
          <div className="table-content-wrapper">
            <div className="table-responsive-wrapper">
              <Table
                columns={columns(userRole, handleToggleStatus)}
                dataSource={collabs.map((collab) => ({
                  ...collab,
                  key: collab.id,
                }))}
                size="middle"
                className="table-font"
                pagination={false}
                style={{ border: "none", width: "100%" }}
                scroll={isMobile || isTablet ? { x: "max-content" } : undefined}
              />
            </div>
            <div className="pagination-container">
              <TablePagination
                current={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        ) : (
          <Empty
            description="No collaborators found."
            style={{ marginTop: 20 }}
          />
        )}

        <CreateCollabModal
          visible={isModalVisible}
          onCancel={handleCancel}
          onCreate={handleCreateCollaborator}
        />
        <Modal
          title={`Change Password for ${
            selectedUserForPasswordChange?.firstName || ""
          }`}
          open={isChangePasswordModalVisible}
          onCancel={() => setIsChangePasswordModalVisible(false)}
          onOk={handleChangePassword}
          okText="Change Password"
          cancelText="Cancel"
        >
          <input
            type="password"
            value={newPassword}
            placeholder="Enter new password"
            onChange={(e) => setNewPassword(e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          />
        </Modal>
      </div>
    </div>
  );
};

export default CollabTable;
