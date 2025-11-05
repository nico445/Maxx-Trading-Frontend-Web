import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { connectSocket } from "../config/socket";
import { API_ROUTES } from "../config/apiEndpoints";

export const useSocketAd = ({ userId, page = 1, limit = 5 }) => {
  const [adsData, setAdsData] = useState([]);
  const [totalAds, setTotalAds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refetchTrigger, setRefetchTrigger] = useState(0);

  // Función para obtener los anuncios paginados
  const fetchAds = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_ROUTES.GET_ALL_ADS_AND_CREATE}?page=${page}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

  
      
      
      setAdsData(response.data.data.ads);
      setTotalAds(response.data.total || response.data.data.total || 0);
      setLoading(false);
    } catch (err) {
     
      setError(err);
      setLoading(false);
    }
  }, [page, limit]);

  const triggerRefetch = () => setRefetchTrigger((prev) => prev + 1);

  // Cargar los anuncios al montar el componente o cambiar página
  useEffect(() => {
    fetchAds();
  }, [fetchAds, refetchTrigger, page, limit]);

  // Handlers para los eventos de socket 
  const handleNewPendingAd = useCallback(
    (ad) => {
      
      // Solo agregamos si no está ya en la lista
      if (!adsData.some((existingAd) => existingAd.id === ad.id)) {
        setAdsData((prevData) => [ad, ...prevData]);
        setTotalAds((prevTotal) => prevTotal + 1);
      }
    },
    [adsData]
  );

  const handleNewActiveAd = useCallback(
    (ad) => {
      
      // Actualizamos si existe, o agregamos si no
      setAdsData((prevData) => {
        const existingIndex = prevData.findIndex((item) => item.id === ad.id);
        if (existingIndex >= 0) {
          const newData = [...prevData];
          newData[existingIndex] = ad;
          return newData;
        }
        return [ad, ...prevData];
      });
    },
    []
  );

const handleExpiredAd = useCallback((ad) => {

  setAdsData((prevData) => {
    return prevData.map(item => {
      if (item.id === ad.id) {
        // Actualiza solo el estado manteniendo los demás datos
        return { ...item, status: "finished" };
      }
      return item;
    });
  });
}, []);

  // Conectar el socket para actualizaciones en tiempo real
  useEffect(() => {
    const socket = connectSocket(userId);
    socket.on("newPendingAd", handleNewPendingAd);
    socket.on("newActiveAd", handleNewActiveAd);
    socket.on("expiredAd", handleExpiredAd);

    socket.on("disconnect", () => {
      console.log("⚠️ El usuario se ha desconectado");
    });

    return () => {
      socket.off("newPendingAd", handleNewPendingAd);
      socket.off("newActiveAd", handleNewActiveAd);
      socket.off("expiredAd", handleExpiredAd);
      socket.off("disconnect");
    };
  }, [userId, handleNewPendingAd, handleNewActiveAd, handleExpiredAd]);

  return {
    data: adsData,
    total: totalAds,
    loading,
    error,
    triggerRefetch,
  };
};
