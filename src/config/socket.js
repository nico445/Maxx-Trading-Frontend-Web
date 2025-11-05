import  io  from "socket.io-client";
let socket;

export const connectSocket = (userId) => {
  
  if (socket) {

    return socket;
  }
  const token = localStorage.getItem("token");
  const BASE_URL = import.meta.env.VITE_API_SOCKET;
 

  if (!token) console.log("⚠️ Token no encontrado, no se puede conectar al socket.");
  
  socket = io(BASE_URL, {
    extraHeaders: {
      authorization: `Bearer ${token}`,
    },
  });

  socket.on("connect", () => {
   
    socket.emit("userOnline", userId);
  });

  socket.on("connect_error", (err) => {
    console.error("❌ Error de conexión con el socket:", err);
  });

  socket.on("disconnect", (reason) => {
    console.warn("⚠️ Desconectado:", reason);
  });

  return socket;
};

export const getSocket = () => {
  if (!socket) console.warn("⚠️ Socket no inicializado aún");
  return socket;
};