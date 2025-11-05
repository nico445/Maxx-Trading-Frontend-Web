/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { Form, Input, Button, Space, message } from "antd";
//import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import "./Profile.css";
import { useSelector } from "react-redux";
import { API_ROUTES } from "../../config/apiEndpoints";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { NAME_REGEX, EMAIL_REGEX} from "../../utils/regex";

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "",
  });
  const [form] = Form.useForm();

  const userId = useSelector((state) => state.auth.userId);
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    if (token) {
      const decodedToken = jwtDecode(token);

      // Manejar caso Superadmin que solo tiene email y role
      if (decodedToken.role === "Superadmin") {
        setFormData({
          firstName: "Super",
          lastName: "Admin",
          email: decodedToken.email,
          role: decodedToken.role,
        });
        form.setFieldsValue({
          firstName: "Super",
          lastName: "Admin",
          email: decodedToken.email,
          role: decodedToken.role,
        });
      } else {
        // Caso normal con todos los campos
        const { firstName, lastName, email, role } = decodedToken;
        setFormData({ firstName, lastName, email, role });
        form.setFieldsValue({ firstName, lastName, email, role });
      }
    }
  }, [token, form]);

  // Función para obtener los datos del usuario
  const fetchUserData = async () => {
    try {
      // No hacer la petición si es Superadmin (ya tenemos los datos del token)
      if (formData.role === "Superadmin") return;

      const response = await axios.get(`${API_ROUTES.PROFILE_URL}/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const { password, ...userDataWithoutPassword } = response.data.data;
      setFormData(userDataWithoutPassword);
      form.setFieldsValue(userDataWithoutPassword);
    } catch (error) {
      console.log("Error retrieving user data:", error);
      if (error.response && error.response.status === 401) {
        message.error("Unauthorized. Please log in again.");
      } else if (error.response && error.response.status !== 404) {
        // No mostrar error para Superadmin (que probablemente dará 404)
        message.error("Error retrieving user data.");
      }
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const handleSubmit = async (values) => {
    try {
      // No permitir edición si es Superadmin
      if (formData.role === "Superadmin") {
        message.info("Superadmin profile cannot be edited");
        setIsEditing(false);
        return;
      }

      // Crear un objeto payload solo con los campos que han cambiado
      const payload = {};

      if (values.firstName !== formData.firstName) {
        payload.firstName = values.firstName;
      }
      if (values.lastName !== formData.lastName) {
        payload.lastName = values.lastName;
      }
      if (values.email !== formData.email) {
        payload.email = values.email;
      }
      if (values.password) {
        payload.password = values.password;
      }

      if (Object.keys(payload).length > 0) {
        const response = await axios.patch(
          `${API_ROUTES.PROFILE_URL}/user/${userId}`,
          payload,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 200) {
          setIsEditing(false);
          message.success("Data updated successfully");
          fetchUserData();
        }
      } else {
        message.info("No changes to save.");
      }
    } catch (error) {
      if (error.response && error.response.status === 401) {
        message.error("Unauthorized. Please log in again.");
      } else {
        message.error("Error updating data.");
      }
    }
  };

  const handleEdit = () => {
    if (isEditing) {
      form.submit();
    } else {
      setIsEditing(true);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        minHeight: "80vh",
        backgroundColor: "#F8F8F8",
      }}
    >
      <div className="profile-container">
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              textAlign: "center",
              fontFamily: "Plus Jakarta Sans",
              fontSize: "25px",
              fontWeight: 600,
              lineHeight: "63px",
            }}
          >
            My Profile
          </h2>
        </div>
        <Form
          form={form}
          initialValues={formData}
          onFinish={handleSubmit}
          layout="vertical"
          requiredMark={false}
        >
          <Form.Item
            label={
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#2C2C2C",
                  fontFamily: "Plus Jakarta Sans",
                  lineHeight: "22px",
                }}
              >
                Name
              </span>
            }
            name="firstName"
            rules={[
              { 
                required: true, 
                message: "Please, enter your name" 
              },
              {
                pattern: NAME_REGEX,
                message: "Name can only contain letters and valid special characters",
              }
            ]}
            style={{
              marginBottom: "2rem",
              color: "#2C2C2C",
              fontFamily: "Plus Jakarta Sans",
              fontSize: "13px",
              fontWeight: "500",
              lineHeight: "15px",
            }}
          >
            <Input
              disabled={!isEditing || formData.role === "Superadmin"}
              size="large"
              variant="filled"
              className="newchat__input"
            />
          </Form.Item>
          <Form.Item
            label={
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#2C2C2C",
                  fontFamily: "Plus Jakarta Sans",
                  lineHeight: "22px",
                }}
              >
                Last Name
              </span>
            }
            name="lastName"
            rules={[
              { 
                required: true, 
                message: "Please, enter your last name" 
              },
              {
                pattern: NAME_REGEX,
                message: "Last name can only contain letters and valid special characters",
              }
            ]}
            style={{
              marginBottom: "2rem",
              color: "#2C2C2C",
              fontFamily: "Plus Jakarta Sans",
              fontSize: "13px",
              fontWeight: "500",
              lineHeight: "15px",
            }}
          >
            <Input
              disabled={!isEditing || formData.role === "Superadmin"}
              size="large"
              variant="filled"
              className="newchat__input"
            />
          </Form.Item>

          <Form.Item
            label="Role"
            name="role"
            style={{
              marginBottom: "2rem",
              color: "#2C2C2C",
              fontFamily: "Plus Jakarta Sans",
              fontSize: "13px",
              fontWeight: "500",
              lineHeight: "15px",
            }}
          >
            <Input
              disabled
              size="large"
              variant="filled"
              className="newchat__input"
            />
          </Form.Item>

          <Form.Item
            label={
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#2C2C2C",
                  fontFamily: "Plus Jakarta Sans",
                  lineHeight: "22px",
                }}
              >
                Email
              </span>
            }
            name="email"
            rules={[
              {
                required: true,
                message: "Please, enter your email",
              },
              {
                pattern: EMAIL_REGEX,
                message: "Please, enter a valid email (e.g., user@example.com)",
              },
            ]}
            style={{
              marginBottom: "2rem",
              color: "#2C2C2C",
              fontFamily: "Plus Jakarta Sans",
              fontSize: "13px",
              fontWeight: "500",
              lineHeight: "15px",
            }}
          >
            <Input
              disabled={!isEditing || formData.role === "Superadmin"}
              variant="filled"
              className="newchat__input"
            />
          </Form.Item>

          <Form.Item
            label={
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#2C2C2C",
                  fontFamily: "Plus Jakarta Sans",
                  lineHeight: "22px",
                }}
              >
                Change Password
              </span>
            }
            name="password"
            rules={[
              {
                validator: (_, value) => {
                  if (!value || value.trim() === "") {
                    return Promise.resolve();
                  }
                  if (value.length < 8) {
                    return Promise.reject(
                      "Password must be at least 8 characters"
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
            style={{
              marginBottom: "2rem",
              color: "#2C2C2C",
              fontFamily: "Plus Jakarta Sans",
              fontSize: "13px",
              fontWeight: "500",
              lineHeight: "15px",
            }}
          >
            <Input.Password
              disabled={!isEditing || formData.role === "Superadmin"}
              variant="filled"
              className="newchat__input"
              placeholder="Leave empty if you do not want to change it"
            />
          </Form.Item>

          <Form.Item>
            <Space style={{ gap: "2rem" }}>
              <Button
                className="btn-submit"
                onClick={handleEdit}
                disabled={formData.role === "Superadmin"}
              >
                {isEditing ? "Save" : "Edit"}
              </Button>
              {isEditing && (
                <Button
                  onClick={() => setIsEditing(false)}
                  className="btn-cancel"
                >
                  Cancel
                </Button>
              )}
            </Space>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
};

export default Profile;
