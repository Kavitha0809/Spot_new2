import React, { useState, useEffect } from 'react';
import SpotAwardAPI from '../services/apiclient';

/**
 * Example component demonstrating how to use the Spot Award API
 * Based on the provided documentation with stored procedures
 */
const SpotAwardAPIExample = () => {
  // State management
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Form data state
  const [formData, setFormData] = useState({
    initiatorMEmpID: '',
    nomineeMEmpID: '',
    justification: '',
    initiatorMGID: '',
    isGHTInitiated: false,
    isDelivered: false
  });

  // Other state
  const [employees, setEmployees] = useState([]);
  const [quotaDetails, setQuotaDetails] = useState(null);
  const [authStatus, setAuthStatus] = useState(null);
  const [nomineeEligible, setNomineeEligible] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // 1. Check user authorization when initiator ID changes
  useEffect(() => {
    const checkAuthorization = async () => {
      if (!formData.initiatorMEmpID) return;
      
      setLoading(true);
      try {
        const response = await SpotAwardAPI.checkUserAuthorization(formData.initiatorMEmpID);
        if (response.success) {
          setAuthStatus(response.data);
        } else {
          setError('Failed to check authorization');
        }
      } catch (err) {
        setError(SpotAwardAPI.handleApiError(err.message));
      } finally {
        setLoading(false);
      }
    };

    checkAuthorization();
  }, [formData.initiatorMEmpID]);

  // 2. Load quota details when employee ID changes
  useEffect(() => {
    const fetchQuotaDetails = async () => {
      if (!formData.initiatorMEmpID) return;
      
      try {
        const response = await SpotAwardAPI.getQuotaDetails(formData.initiatorMEmpID);
        if (response.success) {
          setQuotaDetails(response.data);
        }
      } catch (err) {
        console.error('Failed to fetch quota details:', err);
      }
    };

    fetchQuotaDetails();
  }, [formData.initiatorMEmpID]);

  // 3. Search employees function
  const searchEmployees = async () => {
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    try {
      const response = await SpotAwardAPI.getEmployeeNames({ 
        name: searchTerm 
      });
      if (response.success) {
        setEmployees(response.data);
      } else {
        setError('Failed to search employees');
      }
    } catch (err) {
      setError(SpotAwardAPI.handleApiError(err.message));
    } finally {
      setLoading(false);
    }
  };

  // 4. Check if nominee is eligible
  const checkNomineeEligibility = async () => {
    if (!formData.nomineeMEmpID || !formData.initiatorMEmpID) return;
    
    setLoading(true);
    try {
      const response = await SpotAwardAPI.checkNomineeEligibility(
        formData.nomineeMEmpID, 
        formData.initiatorMEmpID
      );
      if (response.success) {
        setNomineeEligible(response.data);
      } else {
        setError('Failed to check nominee eligibility');
      }
    } catch (err) {
      setError(SpotAwardAPI.handleApiError(err.message));
    } finally {
      setLoading(false);
    }
  };

  // 5. Check if new request is allowed
  const checkNewRequestAllowed = async () => {
    if (!formData.initiatorMEmpID || !formData.initiatorMGID) return;
    
    setLoading(true);
    try {
      const response = await SpotAwardAPI.checkNewRequestAllowed(
        formData.initiatorMEmpID, 
        formData.initiatorMGID
      );
      if (response.success) {
        setSuccessMessage(`Request status: ${JSON.stringify(response.data)}`);
      } else {
        setError('Failed to check request allowance');
      }
    } catch (err) {
      setError(SpotAwardAPI.handleApiError(err.message));
    } finally {
      setLoading(false);
    }
  };

  // 6. Submit spot award request
  const handleSubmitAward = async (e) => {
    e.preventDefault();
    
    if (!formData.initiatorMEmpID || !formData.nomineeMEmpID || !formData.justification) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      const response = await SpotAwardAPI.submitSpotAwardRequest(formData);
      if (response.success) {
        setSuccessMessage('Spot award submitted successfully!');
        setFormData({
          initiatorMEmpID: '',
          nomineeMEmpID: '',
          justification: '',
          initiatorMGID: '',
          isGHTInitiated: false,
          isDelivered: false
        });
      } else {
        setError('Failed to submit spot award');
      }
    } catch (err) {
      setError(SpotAwardAPI.handleApiError(err.message));
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Handle employee selection
  const handleSelectEmployee = (employee) => {
    setFormData(prev => ({
      ...prev,
      nomineeMEmpID: employee.empID || employee.id || ''
    }));
  };

  // Clear messages
  const clearMessages = () => {
    setError(null);
    setSuccessMessage('');
  };
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Spot Award API Integration Example</h1>
      <p>Based on documented stored procedures and API endpoints</p>

      {/* Loading Indicator */}
      {loading && (
        <div style={{ 
          padding: '10px', 
          marginBottom: '20px', 
          backgroundColor: '#cce5ff',
          border: '1px solid #99ccff',
          borderRadius: '4px'
        }}>
          Loading...
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div style={{ 
          padding: '10px', 
          marginBottom: '20px', 
          backgroundColor: '#d4edda',
          border: '1px solid #c3e6cb',
          borderRadius: '4px',
          color: '#155724'
        }}>
          <strong>Success:</strong> {successMessage}
          <button onClick={clearMessages} style={{ marginLeft: '10px' }}>Clear</button>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div style={{ 
          padding: '10px', 
          marginBottom: '20px', 
          backgroundColor: '#f8d7da',
          border: '1px solid #f5c6cb',
          borderRadius: '4px',
          color: '#721c24'
        }}>
          <strong>Error:</strong> {error}
          <button onClick={clearMessages} style={{ marginLeft: '10px' }}>Clear</button>
        </div>
      )}

      {/* Authorization Status */}
      {authStatus && (
        <div style={{ 
          padding: '10px', 
          marginBottom: '20px', 
          backgroundColor: authStatus.isAuthorized ? '#d4edda' : '#f8d7da',
          border: '1px solid ' + (authStatus.isAuthorized ? '#c3e6cb' : '#f5c6cb'),
          borderRadius: '4px'
        }}>
          <strong>Authorization Status (SP: SpotAwardWF_IsRMPHGHTH):</strong> 
          {authStatus.isAuthorized ? ' Authorized (RM/PH/GH/TH)' : ' Not Authorized'}
        </div>
      )}

      {/* Spot Award Form */}
      <div style={{ marginBottom: '30px', border: '1px solid #ddd', padding: '20px', borderRadius: '8px' }}>
        <h2>Submit Spot Award Request</h2>
        <p><em>SP: SpotAwardWF_Master_InsertUpdate</em></p>
        
        <form onSubmit={handleSubmitAward}>
          <div style={{ marginBottom: '15px' }}>
            <label>
              Initiator Employee ID *:
              <input
                type="text"
                value={formData.initiatorMEmpID}
                onChange={(e) => handleInputChange('initiatorMEmpID', e.target.value)}
                style={{ marginLeft: '10px', padding: '8px', width: '200px' }}
                required
                placeholder="Employee ID of initiator"
              />
            </label>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label>
              Nominee Employee ID *:
              <input
                type="text"
                value={formData.nomineeMEmpID}
                onChange={(e) => handleInputChange('nomineeMEmpID', e.target.value)}
                style={{ marginLeft: '10px', padding: '8px', width: '200px' }}
                required
                placeholder="Employee ID of nominee"
              />
            </label>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label>
              Initiator MGID:
              <input
                type="text"
                value={formData.initiatorMGID}
                onChange={(e) => handleInputChange('initiatorMGID', e.target.value)}
                style={{ marginLeft: '10px', padding: '8px', width: '200px' }}
                placeholder="Manager/Department ID"
              />
            </label>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label>
              Justification *:
              <textarea
                value={formData.justification}
                onChange={(e) => handleInputChange('justification', e.target.value)}
                style={{ marginLeft: '10px', padding: '8px', width: '400px', height: '100px' }}
                required
                placeholder="Reason for the spot award..."
              />
            </label>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label>
              <input
                type="checkbox"
                checked={formData.isGHTInitiated}
                onChange={(e) => handleInputChange('isGHTInitiated', e.target.checked)}
              />
              GHT Initiated
            </label>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label>
              <input
                type="checkbox"
                checked={formData.isDelivered}
                onChange={(e) => handleInputChange('isDelivered', e.target.checked)}
              />
              Is Delivered
            </label>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{ 
              padding: '12px 24px', 
              backgroundColor: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginRight: '10px'
            }}
          >
            {loading ? 'Submitting...' : 'Submit Spot Award'}
          </button>

          <button 
            type="button"
            onClick={checkNewRequestAllowed}
            disabled={loading}
            style={{ 
              padding: '12px 24px', 
              backgroundColor: '#28a745', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginRight: '10px'
            }}
          >
            Check Request Allowed
          </button>

          <button 
            type="button"
            onClick={checkNomineeEligibility}
            disabled={loading}
            style={{ 
              padding: '12px 24px', 
              backgroundColor: '#ffc107', 
              color: 'black', 
              border: 'none', 
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            Check Nominee Eligibility
          </button>
        </form>
      </div>

      {/* Nominee Eligibility Status */}
      {nomineeEligible !== null && (
        <div style={{ 
          padding: '10px', 
          marginBottom: '20px', 
          backgroundColor: nomineeEligible ? '#d4edda' : '#f8d7da',
          border: '1px solid ' + (nomineeEligible ? '#c3e6cb' : '#f5c6cb'),
          borderRadius: '4px'
        }}>
          <strong>Nominee Eligibility (SP: SpotAwardWF_IsNomineeEmpRegularAndUnderEqualLevel):</strong> 
          {nomineeEligible ? ' Eligible' : ' Not Eligible'}
        </div>
      )}

      {/* Employee Search */}
      <div style={{ marginBottom: '30px', border: '1px solid #ddd', padding: '20px', borderRadius: '8px' }}>
        <h2>Search Employees</h2>
        <p><em>SP: [WFSRV_LiveEMPDetails]</em></p>
        
        <div style={{ marginBottom: '15px' }}>
          <input
            type="text"
            placeholder="Search for employees..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: '10px', width: '300px', marginRight: '10px' }}
          />
          <button 
            onClick={searchEmployees}
            disabled={loading}
            style={{ 
              padding: '10px 20px', 
              backgroundColor: '#17a2b8', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            Search
          </button>
        </div>
        
        {employees.length > 0 && (
          <div style={{ border: '1px solid #ccc', borderRadius: '4px', maxHeight: '200px', overflowY: 'auto' }}>
            {employees.map((employee, index) => (
              <div 
                key={index}
                onClick={() => handleSelectEmployee(employee)}
                style={{ 
                  padding: '10px', 
                  borderBottom: '1px solid #eee', 
                  cursor: 'pointer',
                  backgroundColor: '#f8f9fa'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#e9ecef'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f8f9fa'}
              >
                {employee.name || employee.empName || `Employee ${index + 1}`} 
                {employee.empID && ` (ID: ${employee.empID})`}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quota Information */}
      <div style={{ marginBottom: '30px', border: '1px solid #ddd', padding: '20px', borderRadius: '8px' }}>
        <h2>Quota Information</h2>
        <p><em>SP: dbo.Spotaward_Get_department_wise_quota_details</em></p>
        
        {quotaDetails && (
          <div style={{ padding: '15px', backgroundColor: '#f8f9fa', border: '1px solid #dee2e6', borderRadius: '4px' }}>
            <h4>Current Quota Details:</h4>
            <pre>{JSON.stringify(quotaDetails, null, 2)}</pre>
          </div>
        )}
      </div>

      {/* API Testing Section */}
      <div style={{ marginBottom: '30px', border: '1px solid #ddd', padding: '20px', borderRadius: '8px' }}>
        <h2>API Testing</h2>
        <p>Test individual API endpoints:</p>
        
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => {
              const empId = prompt('Enter Employee ID:');
              if (empId) SpotAwardAPI.getQuotaDetails(empId);
            }}
            style={{ 
              padding: '8px 16px',
              backgroundColor: '#6f42c1', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Test Quota API
          </button>
          
          <button 
            onClick={() => {
              const depId = prompt('Enter Department MGID:');
              if (depId) SpotAwardAPI.getNominationHistory(depId);
            }}
            style={{ 
              padding: '8px 16px',
              backgroundColor: '#e83e8c', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Test Nomination History
          </button>
          
          <button 
            onClick={() => {
              const awardId = prompt('Enter Award ID:');
              if (awardId) SpotAwardAPI.getSpotAwardDetails(awardId);
            }}
            style={{ 
              padding: '8px 16px',
              backgroundColor: '#20c997', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Test Award Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default SpotAwardAPIExample;
