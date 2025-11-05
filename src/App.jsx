import "./App.css";
import SideBar from "./components/SideBar/SideBar";
import "./assets/font/Fonts.css";
import Login from "./components/Login/Login.jsx";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import { LinkPreviewsProvider } from "../src/contexts/LinkPreviewContext.jsx";

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DrawerProvider } from "./contexts/DrawerContext.jsx";

function App() {
  return (
    <>
      <DrawerProvider>
        <LinkPreviewsProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Login />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/home" element={<SideBar />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </LinkPreviewsProvider>
      </DrawerProvider>
    </>
  );
}

export default App;
