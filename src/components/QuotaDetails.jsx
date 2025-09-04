import React, { useEffect, useState } from "react";
import styles from "../styles/Initiate_page_Styles/QuotaDetails.module.css";
import useSpotAward from "../hooks/useSpotAward.js";

const QuotaDetails = ({ empId = "EMP001", depMGID = "MGR001", year = new Date().getFullYear() }) => {
  const { 
    loading, 
    error, 
    quotaData, 
    nominationHistory,
    getQuotaDetails, 
    getQuotaByDepartment,
    getNominationHistory,
    clearError 
  } = useSpotAward();

  const [displayData, setDisplayData] = useState(null);

  useEffect(() => {
    const fetchQuotaData = async () => {
      try {
        clearError();
        
        // Fetch quota details by employee ID
        const quota = await getQuotaDetails(empId, year);
        
        // Also fetch department-specific quota if depMGID is provided
        if (depMGID) {
          const deptQuota = await getQuotaByDepartment(depMGID);
          console.log('Department quota:', deptQuota);
        }

        // Fetch nomination history
        if (depMGID) {
          const history = await getNominationHistory(depMGID);
          console.log('Nomination history:', history);
        }

        if (quota) {
          setDisplayData(quota);
        }
      } catch (err) {
        console.error('Error fetching quota data:', err);
      }
    };

    fetchQuotaData();
  }, [empId, depMGID, year, getQuotaDetails, getQuotaByDepartment, getNominationHistory, clearError]);

  if (loading) {
    return (
      <div className={styles.root}>
        <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
          Loading quota details...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.root}>
        <div style={{ 
          padding: '20px', 
          textAlign: 'center', 
          color: '#dc2626',
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '6px',
          margin: '10px'
        }}>
          Error: {error}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <div style={{ padding: '10px' }}>
        <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', fontWeight: '600' }}>
          Quota Details {year && `(${year})`}
        </h3>
        
        {displayData ? (
          <div style={{ 
            backgroundColor: '#f8fafc', 
            padding: '15px', 
            borderRadius: '6px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
              {Array.isArray(displayData) ? (
                displayData.map((item, index) => (
                  <div key={index} style={{ marginBottom: '10px', padding: '8px', backgroundColor: 'white', borderRadius: '4px' }}>
                    <strong>Department:</strong> {item.DepartmentName || item.department || 'N/A'}<br/>
                    <strong>Head Count:</strong> {item.HeadCount || item.headCount || 'N/A'}<br/>
                    <strong>Awards Allowed:</strong> {item.AwardAllowed || item.awardAllowed || 'N/A'}<br/>
                    <strong>Awards Issued:</strong> {item.AwardIssued || item.awardIssued || 'N/A'}<br/>
                    <strong>Awards in Pipeline:</strong> {item.AwardInPipeline || item.awardInPipeline || 'N/A'}<br/>
                    <strong>Award Balance:</strong> {item.AwardBalance || item.awardBalance || 'N/A'}
                  </div>
                ))
              ) : (
                <div style={{ padding: '8px', backgroundColor: 'white', borderRadius: '4px' }}>
                  <strong>Employee ID:</strong> {displayData.empId || empId}<br/>
                  <strong>Department:</strong> {displayData.departmentName || displayData.department || 'N/A'}<br/>
                  <strong>Quota Limit:</strong> {displayData.quotaLimit || displayData.awardAllowed || 'N/A'}<br/>
                  <strong>Used Quota:</strong> {displayData.usedQuota || displayData.awardIssued || 'N/A'}<br/>
                  <strong>Remaining Quota:</strong> {displayData.remainingQuota || displayData.awardBalance || 'N/A'}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ 
            color: '#666', 
            fontStyle: 'italic', 
            textAlign: 'center',
            padding: '20px'
          }}>
            No quota data available. Please check your API connection.
          </div>
        )}

        {/* Show nomination history if available */}
        {nominationHistory && nominationHistory.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: '600' }}>
              Recent Nominations
            </h4>
            <div style={{ 
              backgroundColor: '#f0f9ff', 
              padding: '10px', 
              borderRadius: '6px',
              border: '1px solid #bae6fd',
              fontSize: '12px'
            }}>
              {nominationHistory.slice(0, 3).map((item, index) => (
                <div key={index} style={{ marginBottom: '5px' }}>
                  • {item.nomineeName || item.employeeName || 'Unknown'} - {item.status || 'Pending'}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuotaDetails;
