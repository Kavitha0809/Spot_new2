// Spot Award API Client
// Based on the provided documentation with stored procedures

// Temporarily hardcode the API base URL to fix the routing issue
const API_BASE_URL = 'http://localhost:5001';

// Debug logging
console.log('API Base URL:', API_BASE_URL);
console.log('Environment variables:', import.meta.env);

// API Response wrapper
class ApiResponse {
  constructor(success, data, error = null) {
    this.success = success;
    this.data = data;
    this.error = error;
  }
}

// Generic API request handler
const apiRequest = async (endpoint, options = {}) => {
  try {
    const fullUrl = `${API_BASE_URL}${endpoint}`;
    console.log('Making API request to:', fullUrl);
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(fullUrl, config);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return new ApiResponse(true, data);
  } catch (error) {
    console.error('API Request Error:', error);
    return new ApiResponse(false, null, error.message);
  }
};

// 1. Check if user is authorized to initiate request (RM/PH/GH/TH)
// SP: SpotAwardWF_IsRMPHGHTH
// Parameter: InitiatorMEmpID
export const checkUserAuthorization = async (initiatorMEmpID) => {
  return await apiRequest(`/api/SpotAward/isAuthorized?InitiatorMEmpID=${initiatorMEmpID}`, {
    method: 'GET'
  });
};

// 2. Load Quota Details
// SP: dbo.Spotaward_Get_department_wise_quota_details
// Parameters: @MEmpID, Year (default current year)
export const getQuotaDetails = async (mEmpID, year = new Date().getFullYear()) => {
  return await apiRequest(`/api/SpotAward/GetQuotaDetails?empId=${mEmpID}&year=${year}`, {
    method: 'GET'
  });
};

// Alternative quota details by department
export const getQuotaDetailsByDepartment = async (depMGID) => {
  return await apiRequest(`/api/SpotAward/quota/${depMGID}`, {
    method: 'GET'
  });
};

// 3. Show Nomination History by Award Issued count
// SP: SpotAwardWF_GetQuotaANDWFDetailsByMGID
export const getNominationHistory = async (depMGID) => {
  return await apiRequest(`/api/SpotAward/nominationHistory/${depMGID}`, {
    method: 'GET'
  });
};

// 4. Load Employee Names for Nomination
// SP: [WFSRV_LiveEMPDetails]
export const getEmployeeNames = async (searchCriteria = {}) => {
  const queryParams = new URLSearchParams();
  
  if (searchCriteria.name) queryParams.append('name', searchCriteria.name);
  if (searchCriteria.department) queryParams.append('department', searchCriteria.department);
  if (searchCriteria.designation) queryParams.append('designation', searchCriteria.designation);
  
  return await apiRequest(`/api/SpotAward/employees?${queryParams.toString()}`, {
    method: 'GET'
  });
};

// 5. Check if new request is allowed
// SP: IsNewRequestAllowed
// Input: @InitiatorMEmpID, Selected MGID (@InitiatorMGID)
// Output: @NewRequestStatus, @Msg, @DepMGID
export const checkNewRequestAllowed = async (initiatorMEmpID, selectedMGID) => {
  const requestBody = {
    initiatorMEmpID,
    selectedMGID
  };
  
  return await apiRequest('/api/SpotAward/checkNewRequest', {
    method: 'POST',
    body: JSON.stringify(requestBody)
  });
};

// 6. Check if nominee is regular and under/equal level of initiator
// SP: SpotAwardWF_IsNomineeEmpRegularAndUnderEqualLevel
// Parameters: @NomineeMEmpID, @InitiatorMEmpID
export const checkNomineeEligibility = async (nomineeMEmpID, initiatorMEmpID) => {
  const requestBody = {
    nomineeMEmpID,
    initiatorMEmpID
  };
  
  return await apiRequest('/api/SpotAward/checkNomineeEligibility', {
    method: 'POST',
    body: JSON.stringify(requestBody)
  });
};

// 7. Submit/Validate spot award request
// SP: SpotAwardWF_Master_InsertUpdate
// Parameters: @SAID (Initial value 0), @InitiatorMEmpID, @NomineeMEmpID, 
// @Justification, @ISGHTInitiated, @IsDelivered, @InitiatorMGID
export const submitSpotAwardRequest = async (requestData) => {
  const {
    sAID = 0,
    initiatorMEmpID,
    nomineeMEmpID,
    justification,
    isGHTInitiated = false,
    isDelivered = false,
    initiatorMGID
  } = requestData;

  const requestBody = {
    sAID,
    initiatorMEmpID,
    nomineeMEmpID,
    justification,
    isGHTInitiated,
    isDelivered,
    initiatorMGID
  };

  return await apiRequest('/api/SpotAward/submit', {
    method: 'POST',
    body: JSON.stringify(requestBody)
  });
};

// 8. Get spot award details by ID
// SP: SpotAwardWF_GetDataByMasterID
// Parameter: @SAID
export const getSpotAwardDetails = async (sAID) => {
  return await apiRequest(`/api/SpotAward/details/${sAID}`, {
    method: 'GET'
  });
};

// Error handling utility
export const handleApiError = (error) => {
  console.error('API Error:', error);
  
  if (error.includes('401')) {
    return 'You are not authorized to perform this action.';
  } else if (error.includes('404')) {
    return 'The requested resource was not found.';
  } else if (error.includes('500')) {
    return 'Internal server error. Please try again later.';
  } else {
    return 'An unexpected error occurred. Please try again.';
  }
};

// Export all functions as default
const SpotAwardAPI = {
  checkUserAuthorization,
  checkNewRequestAllowed,
  checkNomineeEligibility,
  getQuotaDetails,
  getQuotaDetailsByDepartment,
  getNominationHistory,
  getEmployeeNames,
  submitSpotAwardRequest,
  getSpotAwardDetails,
  handleApiError
};

export default SpotAwardAPI;
