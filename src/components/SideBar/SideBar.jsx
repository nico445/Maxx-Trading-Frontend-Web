import {
  MessageOutlined,
  NotificationOutlined,
  //UserOutlined,
  PoweroffOutlined,
  UserAddOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ExclamationCircleFilled
} from "@ant-design/icons";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import { Layout, Menu, theme, Button, Drawer, message } from "antd";
import { useState, useEffect } from "react";
import { useNavigate,useLocation } from "react-router-dom";
import logo from "../../assets/img/logo.png";
import "./SideBar.css";
import ChatList from "../ChatList/ChatList";
import AdsTable from "../AdsTable/AdsTable";
import Profile from "../Profile/Profile";
import CollabTable from "../CreateCollab/CollabTable";
import { useDispatch } from "react-redux";
import { clearCredentials } from "../../store/reducers/authSlice";

const { Content, Sider } = Layout;

const items2 = [
  {
    key: "chats",
    icon: <MessageOutlined />,
    label: "Chats",
  },
  {
    key: "anuncios",
    icon: <NotificationOutlined />,
    label: "Ads",
  },
  
  {
    key: "crear-colaborador",
    icon: <UserAddOutlined />,
    label: " Collaborators",
  },
  {
    key: "perfil",
    icon: <AccountCircleOutlinedIcon sx={{ fontSize: 20 }} />,
    label: "Profile",
  },
];

const SideBar = () => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [selectedKey, setSelectedKey] = useState("chats");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 991);

  const location = useLocation();
  useEffect(() => {
    if (location.pathname === "/home") {
      window.history.pushState(null, "", "/home");

      const handlePopState = () => {
        window.history.pushState(null, "", "/home");
        
        const key = `popstate_${Date.now()}`;
        const isMobile = window.innerWidth < 768;

        message.config({
          top: isMobile ? '20%' : '30%',
          maxCount: 1,
        });

        message.warning({
          className: 'sidebar-message-container', 
          content: (
            <div className="sidebar-popstate-message">
              <div className="sidebar-message-content">
                <ExclamationCircleFilled className="sidebar-message-icon" />
                <div className="sidebar-message-body">
                  <p className="sidebar-message-text">Do you want to logout?</p>
                  <div className="sidebar-message-actions">
                    <Button 
                      size={isMobile ? 'middle' : 'small'}
                      className="sidebar-message-btn sidebar-cancel-btn"
                      onClick={() => {
                        message.destroy(key);
                        window.history.pushState(null, "", "/home");
                      }}
                    >
                      No
                    </Button>
                    <Button
                      size={isMobile ? 'middle' : 'small'}
                      className="sidebar-message-btn sidebar-confirm-btn"
                      onClick={() => {
                        message.destroy(key);
                        handleLogout();
                      }}
                    >
                      Yes
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ),
          key,
          duration: 0,
          icon: <></>,
        });
      };

      window.addEventListener("popstate", handlePopState);
      return () => window.removeEventListener("popstate", handlePopState);
    }
  }, [location]);

  // Escuchar cambios en el tamaño de la pantalla
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 991);
      if (window.innerWidth >= 991) {
        setMobileDrawerOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    dispatch(clearCredentials());
    window.history.replaceState(null, "", "/");
    navigate("/", { replace: true }); 
  };

  const renderContent = () => {
    switch (selectedKey) {
      case "chats":
        return <ChatList />;
      case "anuncios":
        return <AdsTable />;
      
      case "crear-colaborador":
        return <CollabTable />;
      case "perfil":
        return <Profile />;
      default:
        return <div>Select an option</div>;
    }
  };


const renderMenu = () => (
  <div className="menu-container">
    <div className="menu-content">
      <img className="logo-max" src={logo} alt="Logo" />
      <Menu
        mode="inline"
        selectedKeys={[selectedKey]} 
        onClick={(e) => {
          setSelectedKey(e.key);
          if (isMobile) setMobileDrawerOpen(false);
        }}
        style={{
          flex: 1,
          borderInlineEnd: "none",
        }}
        items={items2.map((item) => ({
          ...item,
          style:
            selectedKey === item.key
              ? { backgroundColor: "#F8F8F8", color: "#19541F" }
              : {},
        }))}
      />
    </div>
    <div className="sidebar__off-btn-container"> {/* Nuevo contenedor */}
      <div className="sidebar__off-btn">
        <Button
          icon={<PoweroffOutlined />}
          type="text"
          size="large"
          onClick={handleLogout}
          style={{ width: "100%", textAlign: "left" }}
        >
          {(!collapsed || isMobile) && "Logout"}
        </Button>
      </div>
    </div>
  </div>
);

  return (
    <Layout>
      <Content>
        <Layout
          style={{
            padding: "24px 0",
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          {/* Botón de menú para móviles */}
          {isMobile && (
            <Button
              type="text"
              icon={
                mobileDrawerOpen ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />
              }
              onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
              style={{
                position: "fixed !important",
                top: 16,
                left: 16,
                zIndex: 1,
                color: "#19541F",
              }}
            />
          )}

          {/* Sidebar para desktop */}
          {!isMobile && (
            <Sider
              collapsible
              collapsed={collapsed}
              onCollapse={(value) => setCollapsed(value)}
              style={{
                background: colorBgContainer,
                padding: "0 16px",
                borderRight: "1px solid #f0f0f0",
                display: "flex",
                flexDirection: "column",
                height: "calc(100vh - 48px)", 
              }}
              width={230}
              collapsedWidth={80}
              breakpoint="md"
              theme="light"
            >
              {renderMenu()}
            </Sider>
          )}

          {/* Drawer para móviles */}
          {isMobile && (
            <Drawer
              placement="left"
              closable={false}
              onClose={() => setMobileDrawerOpen(false)}
              open={mobileDrawerOpen}
              width={230}
              styles={{
                body: {
                  padding: 0,
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                },
              }}
            >
              {renderMenu()}
            </Drawer>
          )}

          <Content
            style={{
              padding: isMobile ? "0 16px" : "0 24px 0 0",
              minHeight: 280,
              marginLeft: isMobile ? 0 : collapsed ? 80 : 230,
              transition: "margin-left 0.2s",
            }}
          >
            {renderContent()}
          </Content>
        </Layout>
      </Content>
    </Layout>
  );
};

export default SideBar;