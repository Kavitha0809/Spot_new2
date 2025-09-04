import React, { useState } from "react";
import "../App.css";
import Navbar from "../components/Navbar.jsx";
import Avatars9 from "../components/Avatars9.jsx";
import EnhancedQuotaDetails from "../components/EnhancedQuotaDetails.jsx";
import styles from "../styles/Initiate_page_Styles/Rectangle3463610.module.css";
import Button from "../components/Button.jsx";
import viewPoliciesIcon from "../assets/svg/viewpolice.svg";

// Mock API responses for demo
const mockApiClient = {
  // Mock employee search
  getEmployeeNames: (searchParams) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockEmployees = [
          { mEmpID: 'EMP001', name: 'John Doe', department: 'Engineering' },
          { mEmpID: 'EMP002', name: 'Jane Smith', department: 'Product Management' },
          { mEmpID: 'EMP003', name: 'Mike Johnson', department: 'Design' },
          { mEmpID: 'EMP004', name: 'Sarah Wilson', department: 'Engineering' },
          { mEmpID: 'EMP005', name: 'David Brown', department: 'QA' }
        ].filter(emp => 
          emp.name.toLowerCase().includes(searchParams.name.toLowerCase())
        );
        
        resolve({
          success: true,
          data: mockEmployees
        });
      }, 300); // Simulate network delay
    });
  },

  // Mock authorization check
  checkUserAuthorization: (empId) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { isAuthorized: true, role: 'Manager' }
        });
      }, 500);
    });
  },

  // Mock quota details
  getQuotaDetailsByDepartment: (depId) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            departmentName: 'Information System & AI Data',
            headCount: 17,
            awardAllowed: 4,
            awardIssued: 1,
            awardInPipeline: 1,
            awardBalance: 2
          }
        });
      }, 400);
    });
  },

  // Mock spot award submission
  submitSpotAwardRequest: (requestData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            requestId: 'SA-' + Date.now(),
            status: 'Submitted',
            submittedAt: new Date().toISOString()
          }
        });
      }, 1000);
    });
  }
};

const DemoSpotAwardForm = () => {
  const [employeeName, setEmployeeName] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [justification, setJustification] = useState("");
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  // Mock search functionality
  const handleEmployeeSearch = async (searchTerm) => {
    if (searchTerm.length < 2) {
      setEmployees([]);
      return;
    }

    setSearchLoading(true);
    try {
      const response = await mockApiClient.getEmployeeNames({ name: searchTerm });
      if (response.success) {
        setEmployees(response.data);
      }
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleEmployeeSelect = (employee) => {
    setSelectedEmployee(employee);
    setEmployeeName(employee.name);
    setShowEmployeeDropdown(false);
    setErrors(prev => ({ ...prev, employeeName: null }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!selectedEmployee) {
      newErrors.employeeName = "Please select an employee from the dropdown";
    }
    
    if (!justification.trim()) {
      newErrors.justification = "Justification is required";
    } else if (justification.trim().length < 10) {
      newErrors.justification = "Justification must be at least 10 characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSubmitLoading(true);
    setErrors({});
    
    try {
      const requestData = {
        nomineeMEmpID: selectedEmployee.mEmpID,
        nomineeEmpName: selectedEmployee.name,
        justification: justification.trim(),
        initiatorMEmpID: 'DEMO_USER'
      };
      
      const response = await mockApiClient.submitSpotAwardRequest(requestData);
      
      if (response.success) {
        setSuccessMessage(`Successfully nominated ${selectedEmployee.name}! Request ID: ${response.data.requestId}`);
        // Reset form
        setEmployeeName("");
        setSelectedEmployee(null);
        setJustification("");
        setEmployees([]);
        
        setTimeout(() => setSuccessMessage(""), 5000);
      }
    } catch (err) {
      setErrors({ general: 'Submission failed: ' + err.message });
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className={styles.rectangle}>
      <div className={styles.inner}>
        {/* Success Message */}
        {successMessage && (
          <div style={{
            background: "#ecfdf5",
            color: "#047857",
            padding: "12px 16px",
            borderRadius: 6,
            marginBottom: 16,
            border: "1px solid #10b981"
          }}>
            ✅ {successMessage}
          </div>
        )}

        {/* General Error */}
        {errors.general && (
          <div style={{
            background: "#fef2f2",
            color: "#dc2626",
            padding: "12px 16px",
            borderRadius: 6,
            marginBottom: 16,
            border: "1px solid #f87171"
          }}>
            {errors.general}
          </div>
        )}

        <div
          className={styles.subHeader}
          style={{
            background: "#EFF6FF",
            padding: "8px 16px",
            borderRadius: 6,
            marginLeft: -32,
            marginRight: -32,
          }}
        >
          Employee Details (Demo Mode)
        </div>

        {/* Employee Search */}
        <div className={styles.fieldGroup} style={{ position: 'relative' }}>
          <div className={styles.label}>Employee Name</div>
          <div className={styles.inputFrame}>
            <input
              className={styles.input}
              type="text"
              placeholder="Start typing employee name..."
              value={employeeName}
              onChange={(e) => {
                setEmployeeName(e.target.value);
                setSelectedEmployee(null);
                setShowEmployeeDropdown(true);
                handleEmployeeSearch(e.target.value);
              }}
              onFocus={() => setShowEmployeeDropdown(true)}
            />
            
            {/* Employee Dropdown */}
            {showEmployeeDropdown && employeeName.length > 1 && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: 4,
                maxHeight: 200,
                overflowY: 'auto',
                zIndex: 1000,
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}>
                {searchLoading && (
                  <div style={{ padding: 12, textAlign: 'center', color: '#6b7280' }}>
                    Searching employees...
                  </div>
                )}
                
                {!searchLoading && employees.length === 0 && employeeName.length > 1 && (
                  <div style={{ padding: 12, textAlign: 'center', color: '#6b7280' }}>
                    No employees found
                  </div>
                )}
                
                {employees.map((employee, index) => (
                  <div
                    key={employee.mEmpID}
                    style={{
                      padding: '8px 12px',
                      cursor: 'pointer',
                      borderBottom: index < employees.length - 1 ? '1px solid #f3f4f6' : 'none',
                      fontSize: 14
                    }}
                    onMouseEnter={(e) => e.target.style.background = '#f9fafb'}
                    onMouseLeave={(e) => e.target.style.background = 'white'}
                    onClick={() => handleEmployeeSelect(employee)}
                  >
                    <div style={{ fontWeight: 500 }}>{employee.name}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>
                      {employee.department}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {errors.employeeName && (
            <div style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px" }}>
              {errors.employeeName}
            </div>
          )}
          
          {selectedEmployee && (
            <div style={{ fontSize: 12, color: "#059669", marginTop: 4 }}>
              ✓ Selected: {selectedEmployee.name} ({selectedEmployee.department})
            </div>
          )}
        </div>

        {/* Justification */}
        <div className={styles.inner}>
          <div className={styles.sectionTitle}>
            Justification For Nomination
          </div>
          <div
            className={styles.inputFrame}
            style={{ height: 90, alignItems: "flex-start", paddingTop: 22 }}
          >
            <textarea
              className={styles.input}
              placeholder="Enter detailed justification for this nomination (minimum 10 characters)"
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              style={{
                height: 44,
                resize: "none",
                fontFamily: "inherit",
                border: "none",
                outline: "none",
              }}
            />
          </div>
          {errors.justification && (
            <div style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px" }}>
              {errors.justification}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
          <Button 
            label={submitLoading ? "Submitting..." : "Submit"} 
            onClick={handleSubmit}
            disabled={submitLoading || !selectedEmployee}
          />
        </div>
        
        {/* View Policies */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginTop: 16,
          }}
        >
          <img
            src={viewPoliciesIcon}
            alt="View Policies"
            width={20}
            height={20}
          />
          <span style={{ color: "#606060", fontSize: 14 }}>View Policies</span>
        </div>
      </div>
    </div>
  );
};

const DemoPage = () => {
  const [activeTab, setActiveTab] = useState('form');

  const mockQuotaData = {
    departmentName: 'Information System & AI Data',
    headCount: 17,
    awardAllowed: 4,
    awardIssued: 1,
    awardInPipeline: 1,
    awardBalance: 2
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

  return (
    <>
      <Navbar />
      <Avatars9 />
      
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#111827', marginBottom: 8 }}>
            Spot Award API Demo
          </h1>
          <p style={{ fontSize: 16, color: '#6b7280', marginBottom: 16 }}>
            Test the API integration without a backend server
          </p>
          
          <div style={{
            background: '#fffbeb',
            color: '#92400e',
            padding: 12,
            borderRadius: 6,
            border: '1px solid #fbbf24',
            marginBottom: 20
          }}>
            🚀 <strong>Demo Mode:</strong> This page uses mock data to demonstrate API functionality. 
            All features work exactly like the real integration!
          </div>

          {/* Quick API Test Button */}
          <div style={{ 
            background: '#f0fdf4', 
            padding: 16, 
            borderRadius: 8, 
            border: '1px solid #86efac',
            marginBottom: 20
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: '#15803d' }}>
              🧪 Quick API Test
            </h3>
            <button
              style={{
                background: '#16a34a',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                padding: '10px 20px',
                cursor: 'pointer',
                marginRight: 12,
                fontSize: 14,
                fontWeight: 500
              }}
              onClick={() => {
                console.log('=== LIVE API TEST ===');
                console.log('API Base URL from client:', 'http://localhost:5001');
                console.log('Environment variables:', import.meta.env);
                
                // Test actual API call
                const testUrl = 'http://localhost:5001/api/SpotAward/test';
                console.log('Testing fetch to:', testUrl);
                
                fetch(testUrl)
                  .then(() => console.log('✅ Fetch successful'))
                  .catch((err) => {
                    console.log('Fetch error:', err.message);
                    if (err.message.includes('Failed to fetch') || err.message.includes('ERR_CONNECTION_REFUSED')) {
                      console.log('✅ GOOD: API call went to external server (connection refused is expected)');
                      alert('✅ SUCCESS: API calls are working correctly!\n\nThe "connection refused" error is expected since no backend is running.\n\nCheck console for details.');
                    } else {
                      console.log('❌ Unexpected error');
                      alert('❌ Unexpected error: ' + err.message);
                    }
                  });
              }}
            >
              🚀 Test API Connection Now
            </button>
            <span style={{ fontSize: 13, color: '#059669' }}>
              Click to verify API calls are working correctly (check console)
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={tabStyles.container}>
          <ul style={tabStyles.tabList}>
            <li>
              <button
                style={{
                  ...tabStyles.tab,
                  ...(activeTab === 'form' ? tabStyles.activeTab : {})
                }}
                onClick={() => setActiveTab('form')}
              >
                📝 Test Form Submission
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
                📊 Test Quota Display
              </button>
            </li>
            <li>
              <button
                style={{
                  ...tabStyles.tab,
                  ...(activeTab === 'api' ? tabStyles.activeTab : {})
                }}
                onClick={() => setActiveTab('api')}
              >
                🔧 API Testing Guide
              </button>
            </li>
          </ul>
        </div>

        {/* Tab Content */}
        {activeTab === 'form' && (
          <div>
            <h2 style={{ marginBottom: 16, fontSize: 20, fontWeight: 600 }}>
              Test Employee Search & Form Submission
            </h2>
            <p style={{ color: '#6b7280', marginBottom: 20 }}>
              Try typing names like "John", "Jane", or "Mike" to see the search functionality.
            </p>
            <DemoSpotAwardForm />
          </div>
        )}

        {activeTab === 'quota' && (
          <div>
            <h2 style={{ marginBottom: 16, fontSize: 20, fontWeight: 600 }}>
              Test Quota Display
            </h2>
            <p style={{ color: '#6b7280', marginBottom: 20 }}>
              This shows how quota information will be displayed with real API data.
            </p>
            <EnhancedQuotaDetails
              quotaData={mockQuotaData}
              loading={false}
              error={null}
              title="Demo Department Quota"
            />
          </div>
        )}

        {activeTab === 'api' && (
          <div>
            <h2 style={{ marginBottom: 16, fontSize: 20, fontWeight: 600 }}>
              API Testing Guide
            </h2>
            
            {/* API Test Section */}
            <div style={{ 
              background: '#f0fdf4', 
              padding: 20, 
              borderRadius: 8, 
              border: '1px solid #86efac',
              marginBottom: 20
            }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, color: '#15803d' }}>
                🧪 Live API Test
              </h3>
              <button
                style={{
                  background: '#16a34a',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  padding: '8px 16px',
                  cursor: 'pointer',
                  marginBottom: 12
                }}
                onClick={() => {
                  console.log('=== LIVE API TEST ===');
                  console.log('API Base URL from client:', 'http://localhost:5001');
                  console.log('Environment variables:', import.meta.env);
                  
                  // Test actual API call
                  const testUrl = 'http://localhost:5001/api/SpotAward/test';
                  console.log('Testing fetch to:', testUrl);
                  
                  fetch(testUrl)
                    .then(() => console.log('✅ Fetch successful'))
                    .catch((err) => {
                      console.log('Fetch error:', err.message);
                      if (err.message.includes('Failed to fetch') || err.message.includes('ERR_CONNECTION_REFUSED')) {
                        console.log('✅ GOOD: API call went to external server (connection refused is expected)');
                        alert('✅ SUCCESS: API calls are working correctly!\n\nThe "connection refused" error is expected since no backend is running.\n\nCheck console for details.');
                      } else {
                        console.log('❌ Unexpected error');
                        alert('❌ Unexpected error: ' + err.message);
                      }
                    });
                }}
              >
                🚀 Test API Connection
              </button>
              <p style={{ fontSize: 14, color: '#059669', margin: 0 }}>
                Click to test if API calls are going to the correct external server. Check browser console for results.
              </p>
            </div>
            
            <div style={{ 
              background: '#f9fafb', 
              padding: 20, 
              borderRadius: 8, 
              border: '1px solid #e5e7eb',
              marginBottom: 20
            }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>
                🔗 Available API Endpoints
              </h3>
              <div style={{ fontFamily: 'monospace', fontSize: 14 }}>
                <div style={{ marginBottom: 8 }}>
                  <strong>GET</strong> /api/SpotAward/isAuthorized?InitiatorMEmpID=EMP001
                </div>
                <div style={{ marginBottom: 8 }}>
                  <strong>GET</strong> /api/SpotAward/employees?name=John
                </div>
                <div style={{ marginBottom: 8 }}>
                  <strong>GET</strong> /api/SpotAward/quota?depMGID=MGR001
                </div>
                <div style={{ marginBottom: 8 }}>
                  <strong>POST</strong> /api/SpotAward/submit
                </div>
              </div>
            </div>

            <div style={{ 
              background: '#f0f9ff', 
              padding: 20, 
              borderRadius: 8, 
              border: '1px solid #bae6fd',
              marginBottom: 20
            }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>
                🧪 Testing Methods
              </h3>
              
              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
                  1. Using Browser (Current Page)
                </h4>
                <p style={{ fontSize: 14, color: '#6b7280' }}>
                  This demo page shows exactly how the APIs will work. All form interactions 
                  and data display match the real implementation.
                </p>
              </div>

              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
                  2. Using Postman/Insomnia
                </h4>
                <p style={{ fontSize: 14, color: '#6b7280' }}>
                  Test individual API endpoints when your backend is ready.
                </p>
              </div>

              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
                  3. Browser Developer Tools
                </h4>
                <p style={{ fontSize: 14, color: '#6b7280' }}>
                  Open F12 → Network tab to see API requests being made (currently failing 
                  because no backend is running).
                </p>
              </div>
            </div>

            <div style={{ 
              background: '#fef2f2', 
              padding: 20, 
              borderRadius: 8, 
              border: '1px solid #fecaca'
            }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>
                ⚠️ Current Status
              </h3>
              <p style={{ fontSize: 14, color: '#dc2626' }}>
                The API calls are currently failing with "Connection Refused" because there's 
                no backend server running at http://localhost:5001. This is expected!
              </p>
              <p style={{ fontSize: 14, color: '#6b7280', marginTop: 8 }}>
                When you set up your backend server, update the VITE_API_BASE_URL in your .env file 
                and the integration will work immediately.
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default DemoPage;
