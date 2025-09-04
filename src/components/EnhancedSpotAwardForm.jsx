import React, { useState, useEffect, useRef } from "react";
import styles from "../styles/Initiate_page_Styles/Rectangle3463610.module.css";
import Button from "./Button.jsx";
import viewPoliciesIcon from "../assets/svg/viewpolice.svg";
import { useSpotAwardAPI, useEmployeeSearch, useQuotaManagement } from "../hooks/useSpotAwardAPI";

const EnhancedSpotAwardForm = ({ 
  onSubmit, 
  initiatorMEmpID, 
  selectedMGID,
  currentYear = new Date().getFullYear() 
}) => {
  // Form state
  const [employeeName, setEmployeeName] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [justification, setJustification] = useState("");
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
  const [errors, setErrors] = useState({});
  const [userAuthorized, setUserAuthorized] = useState(null);
  const [canSubmitNew, setCanSubmitNew] = useState(null);
  
  // Refs
  const employeeDropdownRef = useRef(null);
  
  // Custom hooks
  const {
    loading: apiLoading,
    error: apiError,
    checkAuthorization,
    submitSpotAward,
    checkNewRequestAllowed,
    checkNomineeEligibility,
    clearError
  } = useSpotAwardAPI();
  
  const {
    searchTerm,
    setSearchTerm,
    employees,
    loading: searchLoading,
    error: searchError,
    clearEmployees
  } = useEmployeeSearch();
  
  const {
    quotaData,
    loading: quotaLoading,
    fetchQuotaByDepartment,
    fetchGeneralQuotaDetails
  } = useQuotaManagement();

  // Check user authorization on component mount
  useEffect(() => {
    if (initiatorMEmpID) {
      checkAuthorization(initiatorMEmpID, (authData) => {
        setUserAuthorized(authData?.isAuthorized || false);
      }).catch(err => {
        console.error('Authorization check failed:', err);
        setUserAuthorized(false);
      });
    }
  }, [initiatorMEmpID, checkAuthorization]);

  // Check if new request is allowed when user is authorized
  useEffect(() => {
    if (userAuthorized && initiatorMEmpID && selectedMGID) {
      checkNewRequestAllowed(initiatorMEmpID, selectedMGID, (data) => {
        setCanSubmitNew(data?.canSubmit || false);
      }).catch(err => {
        console.error('New request check failed:', err);
        setCanSubmitNew(false);
      });
    }
  }, [userAuthorized, initiatorMEmpID, selectedMGID, checkNewRequestAllowed]);

  // Fetch quota details when user is authorized
  useEffect(() => {
    if (userAuthorized && initiatorMEmpID) {
      if (selectedMGID) {
        fetchQuotaByDepartment(selectedMGID);
      } else {
        fetchGeneralQuotaDetails(initiatorMEmpID, currentYear);
      }
    }
  }, [userAuthorized, initiatorMEmpID, selectedMGID, currentYear, fetchQuotaByDepartment, fetchGeneralQuotaDetails]);

  // Update search term when employee name changes
  useEffect(() => {
    setSearchTerm(employeeName);
  }, [employeeName, setSearchTerm]);

  // Handle click outside dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (employeeDropdownRef.current && !employeeDropdownRef.current.contains(event.target)) {
        setShowEmployeeDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (!selectedEmployee) {
      newErrors.employeeName = "Please select a valid employee from the dropdown";
    }

    if (!justification.trim()) {
      newErrors.justification = "Justification is required";
    } else if (justification.trim().length < 10) {
      newErrors.justification = "Justification must be at least 10 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setEmployeeName("");
    setSelectedEmployee(null);
    setJustification("");
    setErrors({});
    clearEmployees();
    clearError();
  };

  const handleEmployeeSelect = async (employee) => {
    setSelectedEmployee(employee);
    setEmployeeName(employee.name || employee.EmpName || '');
    setShowEmployeeDropdown(false);
    
    // Check nominee eligibility if we have required data
    if (employee.mEmpID && initiatorMEmpID) {
      try {
        await checkNomineeEligibility(employee.mEmpID, initiatorMEmpID);
      } catch (err) {
        setErrors(prev => ({
          ...prev,
          employeeName: `Employee eligibility check failed: ${err.message}`
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();

    // Clear previous errors
    setErrors({});
    clearError();

    // Check authorization first
    if (userAuthorized === false) {
      setErrors({ general: "You are not authorized to submit spot awards" });
      return;
    }

    if (canSubmitNew === false) {
      setErrors({ general: "New requests are not allowed at this time" });
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      const requestData = {
        initiatorMEmpID,
        nomineeMEmpID: selectedEmployee.mEmpID || selectedEmployee.MEmpID,
        nomineeEmpName: selectedEmployee.name || selectedEmployee.EmpName,
        justification: justification.trim(),
        selectedMGID,
        submissionDate: new Date().toISOString()
      };

      const result = await submitSpotAward(requestData);
      
      if (result.success) {
        // Call parent onSubmit with successful result
        if (onSubmit) {
          onSubmit({
            success: true,
            data: result.data,
            employeeName: selectedEmployee.name || selectedEmployee.EmpName,
            justification: justification.trim()
          });
        }
        
        // Reset form after successful submission
        resetForm();
        
        // Show success message
        alert('Spot award submitted successfully!');
      }
    } catch (err) {
      setErrors({ 
        general: `Submission failed: ${err.message}` 
      });
    }
  };

  // Loading state
  if (userAuthorized === null) {
    return (
      <div className={styles.rectangle}>
        <div className={styles.inner}>
          <div style={{ textAlign: 'center', padding: '20px' }}>
            Checking authorization...
          </div>
        </div>
      </div>
    );
  }

  // Not authorized state
  if (userAuthorized === false) {
    return (
      <div className={styles.rectangle}>
        <div className={styles.inner}>
          <div style={{ textAlign: 'center', padding: '20px', color: '#dc2626' }}>
            You are not authorized to submit spot awards.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.rectangle}>
      <div className={styles.inner}>
        {/* Quota Information */}
        {quotaData && (
          <div style={{ 
            background: "#f0f9ff", 
            padding: "12px 16px", 
            borderRadius: 6, 
            marginBottom: 16,
            border: "1px solid #bae6fd"
          }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#0369a1", marginBottom: 4 }}>
              Quota Status
            </div>
            <div style={{ fontSize: 12, color: "#0c4a6e" }}>
              {quotaData.departmentName && `Department: ${quotaData.departmentName} | `}
              Available: {quotaData.awardBalance || 0} | 
              Used: {quotaData.awardIssued || 0}/{quotaData.awardAllowed || 0}
            </div>
          </div>
        )}

        {/* General Error */}
        {errors.general && (
          <div style={{ 
            background: "#fef2f2", 
            color: "#dc2626", 
            padding: "8px 12px", 
            borderRadius: 4, 
            marginBottom: 16,
            fontSize: 14
          }}>
            {errors.general}
          </div>
        )}

        {/* API Error */}
        {apiError && (
          <div style={{ 
            background: "#fef2f2", 
            color: "#dc2626", 
            padding: "8px 12px", 
            borderRadius: 4, 
            marginBottom: 16,
            fontSize: 14
          }}>
            {apiError}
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
          Employee Details
        </div>

        {/* Employee Name with Search */}
        <div className={styles.fieldGroup}>
          <div className={styles.label}>Employee Name</div>
          <div className={styles.inputFrame} ref={employeeDropdownRef}>
            <input
              className={styles.input}
              type="text"
              placeholder="Start typing employee name..."
              value={employeeName}
              onChange={(e) => {
                setEmployeeName(e.target.value);
                setSelectedEmployee(null);
                setShowEmployeeDropdown(true);
              }}
              onFocus={() => setShowEmployeeDropdown(true)}
              aria-label="Employee Name"
            />
            
            {/* Employee Dropdown */}
            {showEmployeeDropdown && employeeName.length > 2 && (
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
                
                {searchError && (
                  <div style={{ padding: 12, color: '#dc2626', fontSize: 12 }}>
                    Search error: {searchError}
                  </div>
                )}
                
                {!searchLoading && !searchError && employees.length === 0 && employeeName.length > 2 && (
                  <div style={{ padding: 12, textAlign: 'center', color: '#6b7280' }}>
                    No employees found
                  </div>
                )}
                
                {employees.map((employee, index) => (
                  <div
                    key={employee.mEmpID || employee.MEmpID || index}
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
                    <div style={{ fontWeight: 500 }}>
                      {employee.name || employee.EmpName || 'Unknown'}
                    </div>
                    {(employee.department || employee.Department) && (
                      <div style={{ fontSize: 12, color: '#6b7280' }}>
                        {employee.department || employee.Department}
                      </div>
                    )}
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
              ✓ Selected: {selectedEmployee.name || selectedEmployee.EmpName}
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
              aria-label="Justification For Nomination"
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
            label={apiLoading ? "Submitting..." : "Submit"} 
            onClick={handleSubmit}
            disabled={apiLoading || !selectedEmployee || canSubmitNew === false}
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

export default EnhancedSpotAwardForm;
