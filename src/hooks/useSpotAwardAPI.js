import { useState, useEffect, useCallback } from 'react';
import SpotAwardAPI from '../services/apiclient';

/**
 * Custom hook for Spot Award API operations
 * Provides state management and loading states for API calls
 */
export const useSpotAwardAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  // Clear error when starting new operations
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Clear all state
  const clearState = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  // Generic API call wrapper
  const executeAPICall = useCallback(async (apiCall, onSuccess) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiCall();
      if (result.success) {
        setData(result.data);
        if (onSuccess) {
          onSuccess(result.data);
        }
        return result;
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      const formattedError = SpotAwardAPI.handleApiError(err.message);
      setError(formattedError);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Check user authorization (SP: SpotAwardWF_IsRMPHGHTH)
  const checkAuthorization = useCallback(async (initiatorMEmpID, onSuccess) => {
    return executeAPICall(
      () => SpotAwardAPI.checkUserAuthorization(initiatorMEmpID),
      onSuccess
    );
  }, [executeAPICall]);

  // Submit spot award (SP: SpotAwardWF_Master_InsertUpdate)
  const submitSpotAward = useCallback(async (requestData, onSuccess) => {
    return executeAPICall(
      () => SpotAwardAPI.submitSpotAwardRequest(requestData),
      onSuccess
    );
  }, [executeAPICall]);

  // Check if new request is allowed (SP: IsNewRequestAllowed)
  const checkNewRequestAllowed = useCallback(async (initiatorMEmpID, selectedMGID, onSuccess) => {
    return executeAPICall(
      () => SpotAwardAPI.checkNewRequestAllowed(initiatorMEmpID, selectedMGID),
      onSuccess
    );
  }, [executeAPICall]);

  // Check nominee eligibility (SP: SpotAwardWF_IsNomineeEmpRegularAndUnderEqualLevel)
  const checkNomineeEligibility = useCallback(async (nomineeMEmpID, initiatorMEmpID, onSuccess) => {
    return executeAPICall(
      () => SpotAwardAPI.checkNomineeEligibility(nomineeMEmpID, initiatorMEmpID),
      onSuccess
    );
  }, [executeAPICall]);

  // Get quota details (SP: dbo.Spotaward_Get_department_wise_quota_details)
  const getQuotaDetails = useCallback(async (mEmpID, year, onSuccess) => {
    return executeAPICall(
      () => SpotAwardAPI.getQuotaDetails(mEmpID, year),
      onSuccess
    );
  }, [executeAPICall]);

  // Get quota by department
  const getQuotaByDepartment = useCallback(async (depMGID, onSuccess) => {
    return executeAPICall(
      () => SpotAwardAPI.getQuotaDetailsByDepartment(depMGID),
      onSuccess
    );
  }, [executeAPICall]);

  // Get eligible employees (SP: [WFSRV_LiveEMPDetails])
  const getEligibleEmployees = useCallback(async (searchParams, onSuccess) => {
    return executeAPICall(
      () => SpotAwardAPI.getEmployeeNames(searchParams),
      onSuccess
    );
  }, [executeAPICall]);

  // Get award details (SP: SpotAwardWF_GetDataByMasterID)
  const getAwardDetails = useCallback(async (sAID, onSuccess) => {
    return executeAPICall(
      () => SpotAwardAPI.getSpotAwardDetails(sAID),
      onSuccess
    );
  }, [executeAPICall]);

  // Get nomination history (SP: SpotAwardWF_GetQuotaANDWFDetailsByMGID)
  const getNominationHistory = useCallback(async (depMGID, onSuccess) => {
    return executeAPICall(
      () => SpotAwardAPI.getNominationHistory(depMGID),
      onSuccess
    );
  }, [executeAPICall]);

  return {
    // State
    loading,
    error,
    data,
    
    // Actions
    clearError,
    clearState,
    
    // API methods
    checkAuthorization,
    submitSpotAward,
    checkNewRequestAllowed,
    checkNomineeEligibility,
    getQuotaDetails,
    getQuotaByDepartment,
    getEligibleEmployees,
    getAwardDetails,
    getNominationHistory
  };
};

/**
 * Hook for managing employee search with debouncing
 */
export const useEmployeeSearch = (debounceMs = 300) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setEmployees([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await SpotAwardAPI.getEmployeeNames({
          name: searchTerm.trim()
        });
        
        if (response.success) {
          setEmployees(response.data || []);
        } else {
          setError(response.error);
        }
      } catch (err) {
        setError(SpotAwardAPI.handleApiError(err.message));
      } finally {
        setLoading(false);
      }
    }, debounceMs);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, debounceMs]);

  return {
    searchTerm,
    setSearchTerm,
    employees,
    loading,
    error,
    clearEmployees: () => setEmployees([]),
  };
};

/**
 * Hook for quota management
 */
export const useQuotaManagement = () => {
  const [quotaData, setQuotaData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchQuotaByDepartment = useCallback(async (depMGID) => {
    setLoading(true);
    setError(null);

    try {
      const response = await SpotAwardAPI.getQuotaDetailsByDepartment(depMGID);
      if (response.success) {
        setQuotaData(response.data);
      } else {
        setError(response.error);
      }
    } catch (err) {
      setError(SpotAwardAPI.handleApiError(err.message));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchGeneralQuotaDetails = useCallback(async (empId, year) => {
    setLoading(true);
    setError(null);

    try {
      const response = await SpotAwardAPI.getQuotaDetails(empId, year);
      if (response.success) {
        setQuotaData(response.data);
      } else {
        setError(response.error);
      }
    } catch (err) {
      setError(SpotAwardAPI.handleApiError(err.message));
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    quotaData,
    loading,
    error,
    fetchQuotaByDepartment,
    fetchGeneralQuotaDetails,
  };
};
