/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { Table } from "antd";
import TablePagination from "./helpers/TablePagination";
import "./UserTable.css";

const UserTable = ({ data = [] }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const pageSize = 10;

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 580);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Datos paginados (siempre array vacío hasta que reciba data real)
  const paginatedData =
    data?.slice((currentPage - 1) * pageSize, currentPage * pageSize) || [];

  const mobileColumns = [
    {
      title: "Usuario",
      key: "userInfo",
      render: (record) => (
        <div className="mobile-card">
          <div className="mobile-card-row">
            <span className="mobile-label">Nombre:</span>
            <span className="mobile-value">{record.name}</span>
          </div>
          <div className="mobile-card-row">
            <span className="mobile-label">Email:</span>
            <span className="mobile-value">{record.email}</span>
          </div>
          <div className="mobile-card-row">
            <span className="mobile-label">Registro:</span>
            <span className="mobile-value">{record.dataRegister}</span>
          </div>
          <div className="mobile-card-row">
            <span className="mobile-label">Grupo ID:</span>
            <span className="mobile-value group-id">{record.groupId}</span>
          </div>
        </div>
      ),
    },
  ];

  const desktopColumns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: 200,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      width: 250,
    },
    {
      title: "Registration date",
      dataIndex: "dataRegister",
      key: "dataRegister",
      width: 180,
    },
    {
      title: "Group ID",
      dataIndex: "groupId",
      key: "groupId",
      width: 150,
      render: (text) => <span style={{ color: "#A3ACB3" }}>{text}</span>,
    },
  ];

  return (
    <div
      className={`tableUser__main-container ${isMobile ? "mobile-view" : ""}`}
    >
      <div className="table-container">
        <div className="title-container">
          <div className="title-table">List of users</div>
        </div>

        <div className="table-content-wrapper">
          <div className="table-responsive-wrapper">
            <Table
              columns={isMobile ? mobileColumns : desktopColumns}
              dataSource={paginatedData}
              size="middle"
              className={`table-font ${isMobile ? "mobile-table" : ""}`}
              pagination={false}
              locale={{
                emptyText: (
                  <div className="empty-table-message">No users available</div>
                ),
              }}
            />
          </div>

          {/* Mostrar paginación solo si hay datos */}
          {data.length > 0 && (
            <div className="pagination-container">
              <TablePagination
                current={currentPage}
                totalPages={Math.ceil(data.length / pageSize)}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserTable;
