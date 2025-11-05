import { useState, useEffect } from "react";   
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation  } from "react-router-dom";
import { Input, message } from "antd";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import axios from "axios";
import {
  setCredentials,
  setLoading,
  setError,
} from "../../store/reducers/authSlice";
import { API_ROUTES } from "../../config/apiEndpoints";
import Logo from "../../assets/img/Login__logo.png";
import "./Login.css";
import { EMAIL_REGEX, PASSWORD_REGEX } from "../../utils/regex";
import { jwtDecode } from "jwt-decode";

// Configuración global para los mensajes
message.config({
  top: 50,
  duration: 4,
  maxCount: 1,
});

const Login = () => {
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [validEmail, setValidEmail] = useState(false);
  const [validPassword, setValidPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { search } = useLocation();   

  const loading = useSelector((state) => state.auth.loading);

  useEffect(() => {
    const reason = new URLSearchParams(search).get("reason");
    if (reason === "session_revoked") {
      message.warning({
        content: "You were logged out because you logged in on another device.",
        style: { fontSize: 16, color: "#000", backgroundColor: "#fffbe6", padding: "10px 20px" },
      });
      // Limpia el query para que no se repita al recargar
      navigate("/", { replace: true });
    } else if (reason === "expired") {
      message.info({
        content: "Your session has expired. Please log in again.",
        style: { fontSize: 16, color: "#000", backgroundColor: "#e6f4ff", padding: "10px 20px" },
      });
      navigate("/", { replace: true });
    }
  }, [search, navigate]);

  const handleOnChangeEmail = (e) => {
    const value = e.target.value;
    setEmail(value);
    setValidEmail(EMAIL_REGEX.test(value));
  };

  const handleOnChangePassword = (e) => {
    const value = e.target.value;
    setPassword(value);
    setValidPassword(PASSWORD_REGEX.test(value));
  };

  const handleLoginClick = async (event) => {
    event.preventDefault();

    if (!validEmail || !validPassword) {
      message.error({
        content: "Please enter a valid email and password.",
        style: {
          fontSize: "16px",
          color: "#000",
          backgroundColor: "#ff4d4f",
          padding: "10px 20px",
          borderRadius: "4px",
        },
      });
      return;
    }

    dispatch(setLoading(true));

    try {
      const response = await axios.post(
        API_ROUTES.LOGIN_URL,
        { email, password },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200) {
        const { token } = response.data;
        localStorage.setItem("token", token);

        const decodedToken = jwtDecode(token);
        const userId = decodedToken.id;
        const userRole = decodedToken.role;
        
        const allowedRoles = ["Admin", "Superadmin", "Publisher"];
        if (!allowedRoles.includes(userRole)) {
          message.error({
            content: "You do not have permission to access this platform.",
            style: {
              fontSize: "16px",
              color: "#000",
              backgroundColor: "#ff4d4f",
              padding: "10px 20px",
              borderRadius: "4px",
            },
          });
          dispatch(setLoading(false));
          return;
        }

        dispatch(setCredentials({ token, userId, userRole }));
        dispatch(setError(null));

        message.success({
          content: "Logged in successfully",
          style: {
            fontSize: "16px",
            color: "#000",
            backgroundColor: "#52c41a",
            padding: "10px 20px",
            borderRadius: "4px",
          },
        });

        navigate("/home", { replace: true });  
      }
    } catch (error) {
      const errorMessage = error.response?.data.message || "Login error";

      dispatch(setError(errorMessage));

      message.error({
        content: errorMessage,
        style: {
          fontSize: "16px",
          color: "#000",
          backgroundColor: "#ff4d4f",
          padding: "10px 20px",
          borderRadius: "4px",
        },
      });
      console.error("Login error:", error);
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="Login__mainContainer">
      <form className="Login__form" onSubmit={handleLoginClick}>
        <img src={Logo} className="Login__logo" alt="Logo" />

        <div className="Login__fieldContainer">
          <label htmlFor="email" className="Login__label">
            Email
          </label>
          <Input
            id="email"
            value={email}
            onChange={handleOnChangeEmail}
            placeholder="myemail@gmail.com"
            className="Login__inputContainer"
            suffix={
              validEmail ? (
                <CheckOutlined style={{ color: "#19541F" }} />
              ) : (
                <CloseOutlined style={{ color: "#FF4C40" }} />
              )
            }
          />
        </div>

        <div className="Login__fieldContainer">
          <label htmlFor="password" className="Login__label">
            Password
          </label>
          <Input.Password
            placeholder="••••••••"
            id="password"
            value={password}
            className="Login__inputContainer"
            onChange={handleOnChangePassword}
          />
          {!validPassword && password.length > 0 && (
            <p className="Login__errorText">
              Password must be at least 8 characters long.
            </p>
          )}
        </div>

        <div className="Login__btnContainer">
          <button
            className="Login__btn"
            type="submit"
            disabled={loading || !validEmail || !validPassword}
          >
            {loading ? "Loading..." : "Log in"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Login;
