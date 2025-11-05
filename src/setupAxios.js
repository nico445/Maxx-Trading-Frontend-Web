import axios from "axios";

if (!window.__AXIOS_INTERCEPTORS_SET__) {
  axios.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  axios.interceptors.response.use(
    (res) => res,
    (error) => {
      const status = error?.response?.status;
      const code = error?.response?.data?.code;
      const msg = error?.response?.data?.message;

      if (status === 401 && code === "session_revoked") {
        try {
          localStorage.removeItem("token");
        } catch (e) {
          void e; /* noop */
        }
        window.location.href = "/?reason=session_revoked";
        return;
      }
      if (
        status === 401 &&
        (msg === "Invalid token" || msg === "No autorizado")
      ) {
        try {
          localStorage.removeItem("token");
        } catch (e) {
          void e; /* noop */
        }
        window.location.href = "/?reason=expired";
        return;
      }
      return Promise.reject(error);
    }
  );

  window.__AXIOS_INTERCEPTORS_SET__ = true;
}
