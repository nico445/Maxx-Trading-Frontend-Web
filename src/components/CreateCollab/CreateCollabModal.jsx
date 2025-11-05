import PropTypes from "prop-types";
import { Modal, Form, Input, Button, message, Select } from "antd";
import axios from "axios";
import "./CreateCollabModal.css";
import { API_ROUTES } from "../../config/apiEndpoints";
import { addCollaborator } from "../../store/reducers/collaboratorsSlice";
import { useDispatch } from "react-redux";
import { NAME_REGEX, EMAIL_REGEX } from "../../utils/regex";


const { Option } = Select;

const CreateCollabModal = ({ visible = false, onCancel, onCreate }) => {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  //const collaborators = useSelector((state) => state.collaborators.list);
  const validateName = (_, value) => {
    if (!value) {
      return Promise.reject('Please enter the name');
    }
    if (!NAME_REGEX.test(value)) {
      return Promise.reject('Name can only contain letters and common special characters');
    }
    if (value.length < 2) {
      return Promise.reject('Name must be at least 2 characters long');
    }
    return Promise.resolve();
  };

  const validateEmail = (_, value) => {
    if (!value) {
      return Promise.reject('Please enter the email');
    }
    if (!EMAIL_REGEX.test(value)) {
      return Promise.reject('Please enter a valid email address (e.g., user@example.com)');
    }
    return Promise.resolve();
  };

  const validatePassword = (_, value) => {
    if (!value) {
      return Promise.reject('Please enter the password');
    }
    if (value.length < 8) {
      return Promise.reject('Password must be at least 8 characters long');
    }
    return Promise.resolve();
  };
  const onFinish = async (values) => {
  

    const token = localStorage.getItem("token");
    try {
      const response = await axios.post(
        API_ROUTES.CREATE_USER_URL,
        {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          password: values.password,
          role: values.role,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

  
      message.success("Collaborator created successfully!");

      dispatch(addCollaborator(response.data));
     

      if (onCreate) {
        onCreate();
      }

      form.resetFields();
    } catch (error) {
      console.error("Full error object:", error);
      message.error("Error creating collaborator");
    
      if (error.response) {
        if (error.response.status === 400) {
          message.error("Email already exists");
        } else if (error.response.status === 409) {
          message.error(error.response.data.message);
        } else {
          message.error("Error creating collaborator: " + error.response.data.message);
        }
      } else {
        message.error("Network error.");
      }
    }
  };

  return (
    <Modal
      className="custom-modal"
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button
          key="back"
          className="btn-cancel-create-collab"
          onClick={onCancel}
        >
          Cancel
        </Button>,
        <Button
          key="submit"
          className="btn-create-collab-form"
          onClick={() => form.submit()}
        >
          Create
        </Button>,
      ]}
    >
      <Form
        form={form}
        onFinish={onFinish}
        layout="vertical"
        requiredMark={false}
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
          Create Collaborator
        </h2>
        <Form.Item
          name="firstName"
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
          rules={[{ validator: validateName }]}
        >
          <Input
            size="large"
            variant="filled"
            placeholder="Enter collaborator's name"
            className="newchat__input"
          />
        </Form.Item>
        <Form.Item
          name="lastName"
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
              LastName
            </span>
          }
          rules={[{ validator: validateName }]}
        >
          <Input
            size="large"
            variant="filled"
            placeholder="Enter collaborator's last name"
            className="newchat__input"
            
          />
        </Form.Item>
        <Form.Item
          name="email"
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
          rules={[{ validator: validateEmail }]}
        >
          <Input
            type="email"
            size="large"
            variant="filled"
            placeholder="Enter collaborator's email"
            className="newchat__input"
          />
        </Form.Item>
        <Form.Item
          name="password"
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
              Password
            </span>
          }
          rules={[{ validator: validatePassword }]}
        >
          <Input.Password
            size="large"
            variant="filled"
            placeholder="Create a password"
            className="newchat__input"
          />
        </Form.Item>
        <Form.Item
          name="role"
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
              Role
            </span>
          }
          rules={[{ required: true, message: "Please select a role" }]}
        >
          <Select
            size="large"
            placeholder="Select role"
            className="select__input"
            onChange={(value) => {
              form.setFieldsValue({ role: value });
            }}
          >
            <Option value="Admin">Admin</Option>
            <Option value="Publisher">Publisher</Option>
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  );
};

CreateCollabModal.propTypes = {
  visible: PropTypes.bool,
  onCancel: PropTypes.func,
  onCreate: PropTypes.func,
};

export default CreateCollabModal;
