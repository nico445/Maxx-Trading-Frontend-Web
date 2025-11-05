/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import axios from "axios";
import "./AdsTable.css";
import {
  Card,
  Button,
  Input,
  Image,
  Drawer,
  Empty,
  Modal,
  message,
  Dropdown,
  Tooltip,
  Spin,
} from "antd";
import { SearchOutlined, MoreOutlined } from "@ant-design/icons";
import NewAd from "../NewAd/NewAd";
import EditAd from "../EditAd/EditAd";
import TablePagination from "../UserTable/helpers/TablePagination";
import { API_ROUTES } from "../../config/apiEndpoints";

import { useGetClicksByAdIdQuery } from "../../store/reducers/adsMetrics";
import { useSocketAd } from "../../Hooks/useSocketAd";
import { jwtDecode } from "jwt-decode";
import DOMPurify from "dompurify";

const AdsTable = () => {
  const [open, setOpen] = useState(false);
  const [selectedAd, setSelectedAd] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [newAds, setNewAds] = useState(false);
  const [editAd, setEditAd] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 3;

  const token = localStorage.getItem("token");
  const decoded = jwtDecode(token);

  const { data, total, loading, isError, triggerRefetch } = useSocketAd({
    user: decoded?.user?.id,
    page: currentPage,
    limit: pageSize,
  });

  const showDrawer = (ad) => {
    setSelectedAd(ad);
    setOpen(true);
  };

  const closeDrawer = () => {
    setOpen(false);
    setSelectedAd(null);
  };

  const handleNewAdClick = () => {
    setNewAds(true);
  };

  const handleAdCreated = () => {
    setNewAds(false);
    triggerRefetch();
  };

  const handleDeleteAd = (adId) => {
    Modal.confirm({
      title: "Are you sure you want to delete this ad?",
      content: "This action is irreversible.",
      okText: "Yes, delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => deleteAd(adId),
    });
  };

  const deleteAd = async (adId) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`${API_ROUTES.DELETE_AD_URL}/${adId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      message.success("Ad deleted successfully!");
      triggerRefetch();
    } catch (error) {
      message.error("Error deleting ad.", error);
      console.error("Error deleting ad:", error);
    }
  };

  const handleEditAd = (ad) => {
    setEditAd(ad);
  };

  const handleAdUpdated = () => {
    setEditAd(null);
    triggerRefetch();
  };

  const filteredData =
    data?.filter(
      (ad) =>
        ad.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ad.redirectUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ad.title.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const totalPages = Math.ceil(total / pageSize);

  const {
    data: clicksData,
    isLoading: clicksLoading,
    error: clicksError,
  } = useGetClicksByAdIdQuery(selectedAd?.id, {
    skip: !selectedAd,
  });
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "200px",
        }}
      >
        <Spin size="large" style={{ color: "#19541f" }} />
      </div>
    );
  }

  if (isError) {
    return <div>Error fetching ads.</div>;
  }

  const formatItalianDateTime = (dateString) => {
    if (!dateString) return "N/A";

    const date = new Date(dateString);

    // Formato de fecha: DD/MM/YYYY
    const formattedDate = date.toLocaleDateString("it-IT", {
      timeZone: "Europe/Rome",
    });

    // Formato de hora: HH:MM
    const formattedTime = date.toLocaleTimeString("it-IT", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Rome",
    });

    // Detectar si es horario de verano (CEST) o invierno (CET)
    const timeZoneAbbr = date
      .toLocaleString("it-IT", {
        timeZoneName: "short",
        timeZone: "Europe/Rome",
      })
      .split(" ")[2];

    return `${formattedDate} ${formattedTime} (${timeZoneAbbr})`;
  };

  const getMenuItems = (ad) => [
    {
      key: "edit",
      label: "Edit",
      className: "menu-item-edit",
      onClick: (e) => {
        e.domEvent.stopPropagation();
        handleEditAd(ad);
      },
    },
    {
      key: "delete",
      label: "Delete",
      danger: true,
      className: "menu-item-delete",
      onClick: (e) => {
        e.domEvent.stopPropagation();
        handleDeleteAd(ad.id);
      },
    },
  ];

  return (
    <div className="ads-table-container">
      {newAds ? (
        <NewAd setNewAds={setNewAds} onAdCreated={handleAdCreated} />
      ) : editAd ? (
        <EditAd ad={editAd} onAdUpdated={handleAdUpdated} />
      ) : (
        <div className="ads-content-container">
          <div className="ads-table-header">
            <h2 className="title-table">List of ads</h2>
            <div className="ads-table-actions">
              <Button
                size="large"
                className="btn-nuevo"
                onClick={handleNewAdClick}
              >
                Create a new ad
              </Button>
              <Input
                className="search-bar"
                placeholder="Search"
                prefix={<SearchOutlined />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="large"
              />
            </div>
          </div>

          <div className="ads-content-wrapper">
            {filteredData.length === 0 ? (
              <Empty description="No ads found" style={{ marginTop: "20px" }} />
            ) : (
              <div className="ads-grid">
                {filteredData.map((ad) => (
                  <Card
                    key={ad.id}
                    className="ad-card-container"
                    onClick={() => showDrawer(ad)}
                  >
                    <div className="ad-card">
                      <Image
                        preview={false}
                        width={136}
                        height={120}
                        src={ad.image.url}
                        alt="ad"
                        className="ad-card-img"
                      />
                      <div className="ad-card-left">
                        <h3>{ad.title}</h3>
                        <div
                          className="ad-description"
                          dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(ad.description),
                          }}
                        />
                        <a
                          href={ad.redirectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ad-link"
                        >
                          {ad.redirectUrl}
                        </a>
                      </div>
                      <div className="ad-card-right">
                        <p className="ad-date">
                          {" "}
                          <strong>Starts at:</strong>{" "}
                          {formatItalianDateTime(ad.startDateTime)}
                        </p>
                        <p className="ad-date">
                          <strong>Ends at:</strong>{" "}
                          {formatItalianDateTime(ad.endDateTime)}
                        </p>
                        <p className="ad-status" style={{ marginLeft: 0 }}>
                          <strong>Status:</strong> {ad.status}
                        </p>
                      </div>
                      <Dropdown
                        menu={{ items: getMenuItems(ad) }}
                        trigger={["click"]}
                        className="ad-dropdown"
                      >
                        <Button
                          type="text"
                          icon={<MoreOutlined />}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </Dropdown>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {filteredData.length > 0 && (
              <div className="pagination-container">
                <TablePagination
                  current={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </div>

          <Drawer
            placement="right"
            onClose={closeDrawer}
            open={open}
            className="metrics-drawer"
            width={window.innerWidth > 992 ? 500 : "100%"}
          >
            {selectedAd && (
              <div className="drawer-content">
                <h2 className="drawer-title">Metrics</h2>
                <div className="drawer-body">
                  <div className="drawer-image-info">
                    <Image
                      preview={false}
                      width={136}
                      height={120}
                      src={selectedAd.image.url}
                      alt="ad"
                    />
                    <div className="drawer-info">
                      <h3>{selectedAd.title}</h3>
                      <p>
                        <strong>Start date:</strong>{" "}
                        {formatItalianDateTime(selectedAd.startDateTime)}
                      </p>
                      <p>
                        <strong>End date:</strong>{" "}
                        {formatItalianDateTime(selectedAd.endDateTime)}
                      </p>
                    </div>
                  </div>
                  <div className="progress-container">
                    <div className="progress-wrapper">
                      <div className="progress-bar">
                        <div
                          className="progress clicks"
                          style={{
                            width: `${Math.min(
                              clicksData?.data?.clicks || 0,
                              100
                            )}%`,
                          }}
                        ></div>
                      </div>
                      <span className="progress-percentage">
                        {clicksData?.data?.clicks || 0} clicks
                      </span>
                    </div>
                    <div className="progress-wrapper">
                      <div className="progress-bar">
                        <div
                          className="progress views"
                          style={{
                            width: `${Math.min(
                              clicksData?.data?.views || 0,
                              100
                            )}%`,
                          }}
                        ></div>
                      </div>
                      <span className="progress-percentage">
                        {clicksData?.data?.views || 0} views
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Drawer>
        </div>
      )}
    </div>
  );
};

export default AdsTable;
