import React, { useEffect, useState } from "react";
import { useQuotaManagement } from "../hooks/useSpotAwardAPI";

const EnhancedQuotaDetails = ({ 
  mEmpID, 
  depMGID, 
  year = new Date().getFullYear(),
  title = "Quota Details" 
}) => {
  const {
    quotaData,
    loading,
    error,
    fetchQuotaByDepartment,
    fetchGeneralQuotaDetails
  } = useQuotaManagement();

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (depMGID) {
      fetchQuotaByDepartment(depMGID);
    } else if (mEmpID) {
      fetchGeneralQuotaDetails(mEmpID, year);
    }
  }, [depMGID, mEmpID, year, fetchQuotaByDepartment, fetchGeneralQuotaDetails, refreshKey]);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const styles = {
    container: {
      background: "#fff",
      border: "1px solid #e5e7eb",
      borderRadius: 8,
      padding: 20,
      marginBottom: 16
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
      paddingBottom: 12,
      borderBottom: "1px solid #f3f4f6"
    },
    title: {
      fontSize: 18,
      fontWeight: 600,
      color: "#111827"
    },
    refreshButton: {
      background: "#3b82f6",
      color: "white",
      border: "none",
      borderRadius: 4,
      padding: "6px 12px",
      fontSize: 12,
      cursor: "pointer",
      disabled: loading
    },
    loading: {
      textAlign: "center",
      padding: 20,
      color: "#6b7280"
    },
    error: {
      background: "#fef2f2",
      color: "#dc2626",
      padding: 12,
      borderRadius: 4,
      marginBottom: 16
    },
    gridContainer: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: 16
    },
    statCard: {
      background: "#f9fafb",
      padding: 16,
      borderRadius: 6,
      border: "1px solid #e5e7eb"
    },
    statLabel: {
      fontSize: 12,
      color: "#6b7280",
      fontWeight: 500,
      marginBottom: 4
    },
    statValue: {
      fontSize: 24,
      fontWeight: 700,
      color: "#111827"
    },
    statSubtext: {
      fontSize: 11,
      color: "#9ca3af",
      marginTop: 2
    },
    departmentHeader: {
      background: "#eff6ff",
      padding: 12,
      borderRadius: 4,
      marginBottom: 16
    },
    departmentName: {
      fontSize: 14,
      fontWeight: 600,
      color: "#1e40af"
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      marginTop: 16
    },
    th: {
      background: "#f9fafb",
      padding: "12px 16px",
      textAlign: "left",
      fontSize: 12,
      fontWeight: 600,
      color: "#374151",
      borderBottom: "1px solid #e5e7eb"
    },
    td: {
      padding: "12px 16px",
      fontSize: 14,
      color: "#111827",
      borderBottom: "1px solid #f3f4f6"
    },
    progressBar: {
      background: "#e5e7eb",
      borderRadius: 10,
      height: 8,
      overflow: "hidden",
      marginTop: 8
    },
    progressFill: {
      background: "#3b82f6",
      height: "100%",
      borderRadius: 10,
      transition: "width 0.3s ease"
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>
          Loading quota details...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h3 style={styles.title}>{title}</h3>
          <button 
            style={styles.refreshButton} 
            onClick={handleRefresh}
            disabled={loading}
          >
            Retry
          </button>
        </div>
        <div style={styles.error}>
          {error}
        </div>
      </div>
    );
  }

  if (!quotaData) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h3 style={styles.title}>{title}</h3>
          <button 
            style={styles.refreshButton} 
            onClick={handleRefresh}
          >
            Refresh
          </button>
        </div>
        <div style={styles.loading}>
          No quota data available
        </div>
      </div>
    );
  }

  // Handle single department quota data
  if (!Array.isArray(quotaData)) {
    const data = quotaData;
    const usagePercentage = data.awardAllowed > 0 
      ? ((data.awardIssued || 0) / data.awardAllowed) * 100 
      : 0;

    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h3 style={styles.title}>{title}</h3>
          <button 
            style={styles.refreshButton} 
            onClick={handleRefresh}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {data.departmentName && (
          <div style={styles.departmentHeader}>
            <div style={styles.departmentName}>
              {data.departmentName}
            </div>
          </div>
        )}

        <div style={styles.gridContainer}>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Head Count</div>
            <div style={styles.statValue}>{data.headCount || 0}</div>
          </div>
          
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Awards Allowed</div>
            <div style={styles.statValue}>{data.awardAllowed || 0}</div>
          </div>
          
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Awards Issued</div>
            <div style={styles.statValue}>{data.awardIssued || 0}</div>
            <div style={styles.progressBar}>
              <div 
                style={{
                  ...styles.progressFill,
                  width: `${Math.min(usagePercentage, 100)}%`,
                  background: usagePercentage > 90 ? "#dc2626" : 
                             usagePercentage > 75 ? "#f59e0b" : "#10b981"
                }}
              />
            </div>
          </div>
          
          <div style={styles.statCard}>
            <div style={styles.statLabel}>In Pipeline</div>
            <div style={styles.statValue}>{data.awardInPipeline || 0}</div>
          </div>
          
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Available Balance</div>
            <div style={styles.statValue}>{data.awardBalance || 0}</div>
            <div style={styles.statSubtext}>
              {data.awardBalance > 0 ? "Ready to nominate" : "Quota exhausted"}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Handle multiple department quota data
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>{title}</h3>
        <button 
          style={styles.refreshButton} 
          onClick={handleRefresh}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Department</th>
            <th style={styles.th}>Head Count</th>
            <th style={styles.th}>Allowed</th>
            <th style={styles.th}>Issued</th>
            <th style={styles.th}>Pipeline</th>
            <th style={styles.th}>Balance</th>
            <th style={styles.th}>Usage</th>
          </tr>
        </thead>
        <tbody>
          {quotaData.map((dept, index) => {
            const usagePercentage = dept.awardAllowed > 0 
              ? ((dept.awardIssued || 0) / dept.awardAllowed) * 100 
              : 0;

            return (
              <tr key={dept.depMGID || index}>
                <td style={styles.td}>
                  <div style={{ fontWeight: 500 }}>
                    {dept.departmentName || 'Unknown Department'}
                  </div>
                </td>
                <td style={styles.td}>{dept.headCount || 0}</td>
                <td style={styles.td}>{dept.awardAllowed || 0}</td>
                <td style={styles.td}>{dept.awardIssued || 0}</td>
                <td style={styles.td}>{dept.awardInPipeline || 0}</td>
                <td style={styles.td}>
                  <span style={{
                    color: (dept.awardBalance || 0) > 0 ? "#059669" : "#dc2626",
                    fontWeight: 600
                  }}>
                    {dept.awardBalance || 0}
                  </span>
                </td>
                <td style={styles.td}>
                  <div>
                    <span style={{
                      fontSize: 12,
                      color: usagePercentage > 90 ? "#dc2626" : 
                             usagePercentage > 75 ? "#f59e0b" : "#059669"
                    }}>
                      {usagePercentage.toFixed(0)}%
                    </span>
                    <div style={{ ...styles.progressBar, marginTop: 4 }}>
                      <div 
                        style={{
                          ...styles.progressFill,
                          width: `${Math.min(usagePercentage, 100)}%`,
                          background: usagePercentage > 90 ? "#dc2626" : 
                                     usagePercentage > 75 ? "#f59e0b" : "#10b981"
                        }}
                      />
                    </div>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default EnhancedQuotaDetails;
