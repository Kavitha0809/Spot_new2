import { useState, useEffect, useCallback } from 'react';
import SpotAwardAPI from '../services/apiclient.js';

// Main hook for Spot Award API integration
export const useSpotAward = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userData, setUserData] = useState(null);
  const [quotaData, setQuotaData] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [nominationHistory, setNominationHistory] = useState([]);

  // Clear errors
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // 1. Check User Authorization
  const checkAuthorization = useCallback(async (empId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await SpotAwardAPI.checkUserAuthorization(empId);
      if (response.success) {
        setUserData(response.data);
        console.log('User authorization checked:', response.data);
        return response.data;
      } else {
        throw new Error('Authorization check failed');
      }
    } catch (err) {
      const errorMsg = SpotAwardAPI.handleApiError(err.message);
      setError(errorMsg);
      console.error('Authorization error:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Get Quota Details
  const getQuotaDetails = useCallback(async (empId, year = new Date().getFullYear()) => {
    setLoading(true);
    setError(null);
    try {
      const response = await SpotAwardAPI.getQuotaDetails(empId, year);
      if (response.success) {
        setQuotaData(response.data);
        console.log('Quota details fetched:', response.data);
        return response.data;
      } else {
        throw new Error('Failed to fetch quota details');
      }
    } catch (err) {
      const errorMsg = SpotAwardAPI.handleApiError(err.message);
      setError(errorMsg);
      console.error('Quota fetch error:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // 3. Get Quota Details by Department
  const getQuotaByDepartment = useCallback(async (depMGID) => {
    setLoading(true);
    setError(null);
    try {
      const response = await SpotAwardAPI.getQuotaDetailsByDepartment(depMGID);
      if (response.success) {
        setQuotaData(response.data);
        console.log('Department quota details fetched:', response.data);
        return response.data;
      } else {
        throw new Error('Failed to fetch department quota details');
      }
    } catch (err) {
      const errorMsg = SpotAwardAPI.handleApiError(err.message);
      setError(errorMsg);
      console.error('Department quota fetch error:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // 4. Get Nomination History
  const getNominationHistory = useCallback(async (depMGID) => {
    setLoading(true);
    setError(null);
    try {
      const response = await SpotAwardAPI.getNominationHistory(depMGID);
      if (response.success) {
        setNominationHistory(response.data);
        console.log('Nomination history fetched:', response.data);
        return response.data;
      } else {
        throw new Error('Failed to fetch nomination history');
      }
    } catch (err) {
      const errorMsg = SpotAwardAPI.handleApiError(err.message);
      setError(errorMsg);
      console.error('Nomination history error:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // 5. Search Employees
  const searchEmployees = useCallback(async (searchCriteria = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await SpotAwardAPI.getEmployeeNames(searchCriteria);
      if (response.success) {
        setEmployees(response.data);
        console.log('Employees fetched:', response.data);
        return response.data;
      } else {
        throw new Error('Failed to fetch employees');
      }
    } catch (err) {
      const errorMsg = SpotAwardAPI.handleApiError(err.message);
      setError(errorMsg);
      console.error('Employee search error:', errorMsg);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // 6. Check if new request is allowed
  const checkNewRequestAllowed = useCallback(async (initiatorMEmpID, selectedMGID) => {
    setLoading(true);
    setError(null);
    try {
      const response = await SpotAwardAPI.checkNewRequestAllowed(initiatorMEmpID, selectedMGID);
      if (response.success) {
        console.log('New request check result:', response.data);
        return response.data;
      } else {
        throw new Error('Failed to check new request allowance');
      }
    } catch (err) {
      const errorMsg = SpotAwardAPI.handleApiError(err.message);
      setError(errorMsg);
      console.error('New request check error:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // 7. Check nominee eligibility
  const checkNomineeEligibility = useCallback(async (nomineeMEmpID, initiatorMEmpID) => {
    setLoading(true);
    setError(null);
    try {
      const response = await SpotAwardAPI.checkNomineeEligibility(nomineeMEmpID, initiatorMEmpID);
      if (response.success) {
        console.log('Nominee eligibility result:', response.data);
        return response.data;
      } else {
        throw new Error('Failed to check nominee eligibility');
      }
    } catch (err) {
      const errorMsg = SpotAwardAPI.handleApiError(err.message);
      setError(errorMsg);
      console.error('Nominee eligibility error:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // 8. Submit Spot Award Request
  const submitSpotAward = useCallback(async (requestData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await SpotAwardAPI.submitSpotAwardRequest(requestData);
      if (response.success) {
        console.log('Spot award submitted successfully:', response.data);
        return response.data;
      } else {
        throw new Error('Failed to submit spot award');
      }
    } catch (err) {
      const errorMsg = SpotAwardAPI.handleApiError(err.message);
      setError(errorMsg);
      console.error('Spot award submission error:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // 9. Get Spot Award Details by ID
  const getSpotAwardDetails = useCallback(async (sAID) => {
    setLoading(true);
    setError(null);
    try {
      const response = await SpotAwardAPI.getSpotAwardDetails(sAID);
      if (response.success) {
        console.log('Spot award details fetched:', response.data);
        return response.data;
      } else {
        throw new Error('Failed to fetch spot award details');
      }
    } catch (err) {
      const errorMsg = SpotAwardAPI.handleApiError(err.message);
      setError(errorMsg);
      console.error('Spot award details error:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    // State
    loading,
    error,
    userData,
    quotaData,
    employees,
    nominationHistory,

    // Actions
    clearError,
    checkAuthorization,
    getQuotaDetails,
    getQuotaByDepartment,
    getNominationHistory,
    searchEmployees,
    checkNewRequestAllowed,
    checkNomineeEligibility,
    submitSpotAward,
    getSpotAwardDetails
  };
};

export default useSpotAward;
