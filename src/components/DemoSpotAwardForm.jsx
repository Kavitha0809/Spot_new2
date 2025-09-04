import React, { useState, useEffect, useRef } from "react";
import styles from "../styles/Initiate_page_Styles/Rectangle3463610.module.css";
import Button from "./Button.jsx";
import viewPoliciesIcon from "../assets/svg/viewpolice.svg";

const DemoSpotAwardForm = ({ 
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Demo state
  const [userAuthorized, setUserAuthorized] = useState(true); // Demo: Always authorized
  const [canSubmitNew, setCanSubmitNew] = useState(true); // Demo: Always can submit
  const [searchLoading, setSearchLoading] = useState(false);
  
  // Refs
  const employeeDropdownRef = useRef(null);
  
  // Demo data
  const demoEmployees = [
    { mEmpID: 'EMP001', name: 'John Smith', department: 'Information System & AI Data' },
    { mEmpID: 'EMP002', name: 'Sarah Johnson', department: 'Data Tools' },
    { mEmpID: 'EMP003', name: 'Mike Wilson', department: 'Data Source' },
    { mEmpID: 'EMP004', name: 'Emily Davis', department: 'Analytics' },
    { mEmpID: 'EMP005', name: 'David Brown', department: 'Engineering' }
  ];
  
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  
  const quotaData = {
    departmentName: 'Information System & AI Data',
    awardBalance: 4,
    awardIssued: 3,
    awardAllowed: 7,
    awardInPipeline: 0
  };

  // Filter employees based on search
  useEffect(() => {
    if (!employeeName.trim()) {
      setFilteredEmployees([]);
      return;
    }

    setSearchLoading(true);
    const timeoutId = setTimeout(() => {
      const filtered = demoEmployees.filter(emp => 
        emp.name.toLowerCase().includes(employeeName.toLowerCase())
      );
      setFilteredEmployees(filtered);
      setSearchLoading(false);
    }, 300); // Simulate API delay

    return () => clearTimeout(timeoutId);
  }, [employeeName]);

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
    setFilteredEmployees([]);
  };

  const handleEmployeeSelect = (employee) => {
    setSelectedEmployee(employee);
    setEmployeeName(employee.name);
    setShowEmployeeDropdown(false);
  };

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();

    // Clear previous errors
    setErrors({});

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      try {
        const submissionResult = {
          success: true,
          data: {
            submissionId: `SA-${Date.now()}`,
            status: 'Submitted',
            submittedAt: new Date().toISOString()
          },
          employeeName: selectedEmployee.name,
          justification: justification.trim()
        };

        // Call parent onSubmit
        if (onSubmit) {
          onSubmit(submissionResult);
        }
        
        // Reset form after successful submission
        resetForm();
        
        // Show success message
        alert('Demo: Spot award submitted successfully!');
      } catch (err) {
        setErrors({ 
          general: `Demo submission error: ${err.message}` 
        });
      } finally {
        setIsSubmitting(false);
      }
    }, 1000); // Simulate 1 second API call
  };

  return (
    <div className={styles.rectangle}>
      <div className={styles.inner}>
        {/* Demo Notice */}
        <div style={{ 
          background: "#fef3c7", 
          color: "#92400e", 
          padding: "8px 12px", 
          borderRadius: 4, 
          marginBottom: 16,
          fontSize: 12,
          border: "1px solid #fbbf24"
        }}>
          🎭 Demo Mode: Using mock data (no backend required)
        </div>

        {/* Quota Information */}
        <div style={{ 
          background: "#f0f9ff", 
          padding: "12px 16px", 
          borderRadius: 6, 
          marginBottom: 16,
          border: "1px solid #bae6fd"
        }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#0369a1", marginBottom: 4 }}>
            Quota Status (Demo)
          </div>
          <div style={{ fontSize: 12, color: "#0c4a6e" }}>
            Department: {quotaData.departmentName} | 
            Available: {quotaData.awardBalance} | 
            Used: {quotaData.awardIssued}/{quotaData.awardAllowed}
          </div>
        </div>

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
                
                {!searchLoading && filteredEmployees.length === 0 && employeeName.length > 1 && (
                  <div style={{ padding: 12, textAlign: 'center', color: '#6b7280' }}>
                    No employees found
                  </div>
                )}
                
                {!searchLoading && filteredEmployees.map((employee, index) => (
                  <div
                    key={employee.mEmpID}
                    style={{
                      padding: '8px 12px',
                      cursor: 'pointer',
                      borderBottom: index < filteredEmployees.length - 1 ? '1px solid #f3f4f6' : 'none',
                      fontSize: 14
                    }}
                    onMouseEnter={(e) => e.target.style.background = '#f9fafb'}
                    onMouseLeave={(e) => e.target.style.background = 'white'}
                    onClick={() => handleEmployeeSelect(employee)}
                  >
                    <div style={{ fontWeight: 500 }}>
                      {employee.name}
                    </div>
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
              ✓ Selected: {selectedEmployee.name}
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
            label={isSubmitting ? "Submitting..." : "Submit"} 
            onClick={handleSubmit}
            disabled={isSubmitting || !selectedEmployee}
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

export default DemoSpotAwardForm;
