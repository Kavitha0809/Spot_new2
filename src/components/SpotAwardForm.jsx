import React, { useState, useEffect } from "react";
import styles from "../styles/Initiate_page_Styles/Rectangle3463610.module.css";
import Button from "./Button.jsx";
import viewPoliciesIcon from "../assets/svg/viewpolice.svg";
import useSpotAward from "../hooks/useSpotAward.js";

const SpotAwardForm = ({ onSubmit, initiatorMEmpID = "EMP001", selectedMGID = "MGR001" }) => {
  const [employeeName, setEmployeeName] = useState("");
  const [justification, setJustification] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const { 
    loading, 
    error, 
    employees,
    searchEmployees,
    checkAuthorization,
    checkNewRequestAllowed,
    checkNomineeEligibility,
    submitSpotAward,
    clearError
  } = useSpotAward();

  // Check user authorization on component mount
  useEffect(() => {
    if (initiatorMEmpID) {
      checkAuthorization(initiatorMEmpID);
    }
  }, [initiatorMEmpID, checkAuthorization]);

  // Search employees when name changes
  useEffect(() => {
    if (employeeName.length >= 2) {
      setShowDropdown(true);
      searchEmployees({ name: employeeName });
    } else {
      setShowDropdown(false);
    }
  }, [employeeName, searchEmployees]);

  // Handle employee selection from dropdown
  const handleEmployeeSelect = (employee) => {
    setSelectedEmployee(employee);
    setEmployeeName(employee.name);
    setShowDropdown(false);
    console.log('Selected employee:', employee);
  };

  async function handleSubmit(e) {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    
    const name = employeeName.trim();
    const just = justification.trim();
    
    if (!name || !just) {
      alert("Please enter Employee Name and Justification.");
      return;
    }

    try {
      // Clear any previous errors
      clearError();

      // Check if new request is allowed
      const requestCheck = await checkNewRequestAllowed(initiatorMEmpID, selectedMGID);
      if (!requestCheck?.NewRequestStatus) {
        alert(requestCheck?.Msg || "New request not allowed at this time.");
        return;
      }

      // If we have a selected employee, check their eligibility
      if (selectedEmployee) {
        const eligibilityCheck = await checkNomineeEligibility(selectedEmployee.mEmpID, initiatorMEmpID);
        if (!eligibilityCheck) {
          alert("Selected nominee is not eligible for spot award.");
          return;
        }
        console.log('Nominee eligibility confirmed:', eligibilityCheck);
      }

      // Submit the spot award
      const submissionData = {
        initiatorMEmpID,
        nomineeMEmpID: selectedEmployee?.mEmpID || 'UNKNOWN',
        justification: just,
        initiatorMGID: selectedMGID,
        isGHTInitiated: false,
        isDelivered: false
      };

      const result = await submitSpotAward(submissionData);
      
      if (result) {
        console.log('Spot award submission successful:', result);
        if (onSubmit) {
          onSubmit({ 
            employeeName: name, 
            justification: just, 
            apiResult: result,
            selectedEmployee 
          });
        }
        alert(`Spot Award Request submitted successfully!\n\nEmployee: ${name}\nJustification: ${just}`);
        
        // Reset form
        setEmployeeName("");
        setJustification("");
        setSelectedEmployee(null);
      } else {
        alert("Failed to submit spot award. Please try again.");
      }
    } catch (err) {
      console.error('Submission error:', err);
      alert("An error occurred while submitting. Please try again.");
    }
  }

  return (
    <div className={styles.rectangle}>
      <div className={styles.inner}>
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

        {/* Frame 1321314584 */}
        <div className={styles.fieldGroup}>
          {/* Label */}
          <div className={styles.label}>Employee Name</div>
          {/* Input Frame */}
          <div className={styles.inputFrame} style={{ position: 'relative' }}>
            <input
              className={styles.input}
              type="text"
              placeholder="  Enter Employee Name"
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              onFocus={() => employeeName.length >= 2 && setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
              aria-label="Employee Name"
            />
            
            {/* Employee Dropdown */}
            {showDropdown && employees && employees.length > 0 && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                backgroundColor: 'white',
                border: '1px solid #ccc',
                borderRadius: '4px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                zIndex: 1000,
                maxHeight: '200px',
                overflowY: 'auto'
              }}>
                {employees.map((employee, index) => (
                  <div
                    key={employee.mEmpID || index}
                    style={{
                      padding: '8px 12px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #eee',
                      fontSize: '14px'
                    }}
                    onMouseDown={() => handleEmployeeSelect(employee)}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f5f5f5'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                  >
                    <div><strong>{employee.name}</strong></div>
                    <div style={{ color: '#666', fontSize: '12px' }}>
                      {employee.department} | {employee.mEmpID}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Loading indicator */}
            {loading && (
              <div style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '12px',
                color: '#666'
              }}>
                Loading...
              </div>
            )}
          </div>
          
          {/* Error display */}
          {error && (
            <div style={{
              color: '#dc2626',
              fontSize: '12px',
              marginTop: '4px',
              padding: '4px 8px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '4px'
            }}>
              {error}
            </div>
          )}
          
          {/* Selected employee confirmation */}
          {selectedEmployee && (
            <div style={{
              fontSize: '12px',
              marginTop: '4px',
              padding: '4px 8px',
              backgroundColor: '#f0f9ff',
              border: '1px solid #bae6fd',
              borderRadius: '4px',
              color: '#0369a1'
            }}>
              ✓ Selected: {selectedEmployee.name} ({selectedEmployee.department})
            </div>
          )}
        </div>

        {/* Frame 1272628575 */}
        <div className={styles.inner}>
          {/* Label */}
          <div className={styles.sectionTitle}>
            Justification For Nomination
          </div>
          {/* Input Frame (multiline to represent 90px height) */}
          <div
            className={styles.inputFrame}
            style={{ height: 90, alignItems: "flex-start", paddingTop: 22 }}
          >
            <input
              className={styles.input}
              type="text"
              placeholder="  Need Proxy Approval for Design Reference"
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              aria-label="Justification For Nomination"
              style={{ height: 44 }}
            />
          </div>
        </div>

        {/* Action area: Submit right, View Policies below left */}
        <div
          style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}
        >
          <Button 
            label={loading ? "Submitting..." : "Submit"} 
            onClick={handleSubmit}
            disabled={loading}
          />
        </div>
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

export default SpotAwardForm;
