import React, { useState, useEffect } from "react";
import "../App.css";
import Navbar from "../components/Navbar.jsx";
import Avatars9 from "../components/Avatars9.jsx";
import EnhancedSpotAwardForm from "../components/EnhancedSpotAwardForm.jsx";
import EnhancedQuotaDetails from "../components/EnhancedQuotaDetails.jsx";
import { useSpotAwardAPI } from "../hooks/useSpotAwardAPI";

const CompleteSpotAwardWorkflow = () => {
  // Mock user data - in a real app, this would come from authentication/session
  const [currentUser] = useState({
    mEmpID: 'EMP001', // Replace with actual user ID from auth
    selectedMGID: 'MGR001', // Replace with actual manager/department ID
    departmentName: 'Information System & AI Data',
    isLoggedIn: true,
    role: 'Manager' // Could be 'Manager', 'Admin', 'Employee', etc.
  });

  const [activeTab, setActiveTab] = useState('nominate'); // 'nominate', 'quota', 'history'
  const [submissionHistory, setSubmissionHistory] = useState([]);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [lastSubmission, setLastSubmission] = useState(null);

  const {
    loading: apiLoading,
    error: apiError,
    data: historyData,
    getNominationHistory,
    clearError
  } = useSpotAwardAPI();

  // Load nomination history when component mounts
  useEffect(() => {
    if (currentUser.selectedMGID && activeTab === 'history') {
      getNominationHistory(currentUser.selectedMGID);
    }
  }, [currentUser.selectedMGID, activeTab, getNominationHistory]);

  const handleSpotAwardSubmit = (submissionResult) => {
    console.log('Spot Award Submission Result:', submissionResult);
    
    if (submissionResult.success) {
      setLastSubmission(submissionResult);
      setShowSuccessMessage(true);
      
      // Add to local history
      const newSubmission = {
        id: Date.now(),
        employeeName: submissionResult.employeeName,
        justification: submissionResult.justification,
        submittedAt: new Date().toISOString(),
        status: 'Submitted',
        ...submissionResult.data
      };
      
      setSubmissionHistory(prev => [newSubmission, ...prev]);
      
      // Hide success message after 5 seconds
      setTimeout(() => {
        setShowSuccessMessage(false);
      }, 5000);
      
      // Refresh quota data by switching tabs
      if (activeTab === 'nominate') {
        setActiveTab('quota');
        setTimeout(() => setActiveTab('nominate'), 100);
      }
    }
  };

  const tabStyles = {
    container: {
      borderBottom: '1px solid #e5e7eb',
      marginBottom: 20
    },
    tabList: {
      display: 'flex',
      gap: 0,
      margin: 0,
      padding: 0,
      listStyle: 'none'
    },
    tab: {
      padding: '12px 24px',
      background: 'none',
      border: 'none',
      borderBottom: '2px solid transparent',
      cursor: 'pointer',
      fontSize: 14,
      fontWeight: 500,
      color: '#6b7280',
      transition: 'all 0.2s'
    },
    activeTab: {
      color: '#3b82f6',
      borderBottomColor: '#3b82f6'
    }
  };

  const pageStyles = {
    container: {
      maxWidth: 1200,
      margin: '0 auto',
      padding: '20px'
    },
    header: {
      marginBottom: 24
    },
    title: {
      fontSize: 28,
      fontWeight: 700,
      color: '#111827',
      marginBottom: 8
    },
    subtitle: {
      fontSize: 16,
      color: '#6b7280',
      marginBottom: 16
    },
    userInfo: {
      background: '#f8fafc',
      padding: 12,
      borderRadius: 6,
      border: '1px solid #e2e8f0',
      marginBottom: 20
    },
    successMessage: {
      background: '#ecfdf5',
      border: '1px solid #10b981',
      color: '#047857',
      padding: 16,
      borderRadius: 8,
      marginBottom: 20,
      display: 'flex',
      alignItems: 'center',
      gap: 12
    },
    closeButton: {
      background: 'none',
      border: 'none',
      color: '#047857',
      cursor: 'pointer',
      fontSize: 18,
      marginLeft: 'auto'
    }
  };

  if (!currentUser.isLoggedIn) {
    return (
      <>
        <Navbar />
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h2>Access Denied</h2>
          <p>Please log in to access the Spot Award system.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Avatars9 />
      
      <div style={pageStyles.container}>
        <div style={pageStyles.header}>
          <h1 style={pageStyles.title}>Spot Award Management</h1>
          <p style={pageStyles.subtitle}>
            Nominate employees for spot awards and manage quota allocation
          </p>
          
          <div style={pageStyles.userInfo}>
            <strong>Current User:</strong> {currentUser.mEmpID} | 
            <strong> Department:</strong> {currentUser.departmentName} | 
            <strong> Role:</strong> {currentUser.role}
          </div>
        </div>

        {/* Success Message */}
        {showSuccessMessage && lastSubmission && (
          <div style={pageStyles.successMessage}>
            <span>✅</span>
            <div>
              <strong>Nomination Submitted Successfully!</strong>
              <br />
              Employee: {lastSubmission.employeeName}
            </div>
            <button 
              style={pageStyles.closeButton}
              onClick={() => setShowSuccessMessage(false)}
            >
              ×
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div style={tabStyles.container}>
          <ul style={tabStyles.tabList}>
            <li>
              <button
                style={{
                  ...tabStyles.tab,
                  ...(activeTab === 'nominate' ? tabStyles.activeTab : {})
                }}
                onClick={() => setActiveTab('nominate')}
              >
                Nominate Employee
              </button>
            </li>
            <li>
              <button
                style={{
                  ...tabStyles.tab,
                  ...(activeTab === 'quota' ? tabStyles.activeTab : {})
                }}
                onClick={() => setActiveTab('quota')}
              >
                Quota Details
              </button>
            </li>
            <li>
              <button
                style={{
                  ...tabStyles.tab,
                  ...(activeTab === 'history' ? tabStyles.activeTab : {})
                }}
                onClick={() => setActiveTab('history')}
              >
                Nomination History
              </button>
            </li>
          </ul>
        </div>

        {/* Tab Content */}
        {activeTab === 'nominate' && (
          <div>
            <h2 style={{ marginBottom: 16, fontSize: 20, fontWeight: 600 }}>
              Submit New Nomination
            </h2>
            <EnhancedSpotAwardForm
              onSubmit={handleSpotAwardSubmit}
              initiatorMEmpID={currentUser.mEmpID}
              selectedMGID={currentUser.selectedMGID}
              currentYear={new Date().getFullYear()}
            />
          </div>
        )}

        {activeTab === 'quota' && (
          <div>
            <h2 style={{ marginBottom: 16, fontSize: 20, fontWeight: 600 }}>
              Department Quota Information
            </h2>
            <EnhancedQuotaDetails
              mEmpID={currentUser.mEmpID}
              depMGID={currentUser.selectedMGID}
              year={new Date().getFullYear()}
              title="Current Year Quota Status"
            />
          </div>
        )}

        {activeTab === 'history' && (
          <div>
            <h2 style={{ marginBottom: 16, fontSize: 20, fontWeight: 600 }}>
              Nomination History
            </h2>
            
            {apiLoading && (
              <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>
                Loading nomination history...
              </div>
            )}
            
            {apiError && (
              <div style={{ 
                background: '#fef2f2', 
                color: '#dc2626', 
                padding: 16, 
                borderRadius: 8,
                marginBottom: 16
              }}>
                Error loading history: {apiError}
              </div>
            )}
            
            {/* Local submission history */}
            {submissionHistory.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>
                  Recent Submissions (This Session)
                </h3>
                <div style={{ 
                  background: '#fff', 
                  border: '1px solid #e5e7eb', 
                  borderRadius: 8,
                  overflow: 'hidden'
                }}>
                  {submissionHistory.map((submission, index) => (
                    <div 
                      key={submission.id}
                      style={{ 
                        padding: 16, 
                        borderBottom: index < submissionHistory.length - 1 ? '1px solid #f3f4f6' : 'none'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div>
                          <div style={{ fontWeight: 600, marginBottom: 4 }}>
                            {submission.employeeName}
                          </div>
                          <div style={{ fontSize: 14, color: '#6b7280', marginBottom: 8 }}>
                            {submission.justification}
                          </div>
                          <div style={{ fontSize: 12, color: '#9ca3af' }}>
                            Submitted: {new Date(submission.submittedAt).toLocaleString()}
                          </div>
                        </div>
                        <span style={{
                          background: '#dbeafe',
                          color: '#1e40af',
                          padding: '4px 8px',
                          borderRadius: 4,
                          fontSize: 12,
                          fontWeight: 500
                        }}>
                          {submission.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* API-loaded history */}
            {historyData && (
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>
                  Department History
                </h3>
                <div style={{ 
                  background: '#fff', 
                  border: '1px solid #e5e7eb', 
                  borderRadius: 8,
                  padding: 16
                }}>
                  <pre style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
                    {JSON.stringify(historyData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
            
            {!apiLoading && !apiError && !historyData && submissionHistory.length === 0 && (
              <div style={{ 
                textAlign: 'center', 
                padding: 40, 
                color: '#6b7280',
                background: '#f9fafb',
                borderRadius: 8,
                border: '1px solid #e5e7eb'
              }}>
                No nomination history found
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default CompleteSpotAwardWorkflow;
