# Spot Award API Integration Documentation

## Overview
This documentation provides comprehensive information about the Spot Award API integration based on the provided stored procedures and endpoints. The API allows for spot award management, employee searches, quota tracking, and approval workflows.

## Table of Contents
1. [API Configuration](#api-configuration)
2. [API Functions](#api-functions)
3. [React Hooks](#react-hooks)
4. [Example Usage](#example-usage)
5. [Error Handling](#error-handling)
6. [Stored Procedures Reference](#stored-procedures-reference)

## API Configuration

### Environment Variables
Create a `.env` file in your project root:

```bash
# API Base URL - Update this to your actual API server URL
REACT_APP_API_BASE_URL=http://localhost:5001

# API Timeout (in milliseconds)
REACT_APP_API_TIMEOUT=30000

# Enable API debugging in development
REACT_APP_API_DEBUG=true

# Version of the API being used
REACT_APP_API_VERSION=v1
```

### Base Configuration
The API client is configured with:
- Base URL from environment variables
- JSON content type headers
- Error handling and logging
- Response standardization

## API Functions

### 1. Authorization Functions

#### `checkUserAuthorization(initiatorMEmpID)`
**Stored Procedure:** `SpotAwardWF_IsRMPHGHTH`

Checks if the user is authorized to initiate a spot award request (RM/PH/GH/TH roles).

```javascript
import SpotAwardAPI from '../services/apiclient';

const response = await SpotAwardAPI.checkUserAuthorization('EMP123');
if (response.success) {
  console.log('Authorization status:', response.data);
}
```

**Parameters:**
- `initiatorMEmpID` (string): The employee ID of the initiator

**Returns:**
- `success` (boolean): Request success status
- `data` (object): Authorization details including role information
- `error` (string): Error message if failed

### 2. Quota Management Functions

#### `getQuotaDetails(mEmpID, year)`
**Stored Procedure:** `dbo.Spotaward_Get_department_wise_quota_details`

Loads quota details for a specific employee and year.

```javascript
const response = await SpotAwardAPI.getQuotaDetails('EMP123', 2025);
if (response.success) {
  console.log('Quota details:', response.data);
}
```

**Parameters:**
- `mEmpID` (string): Employee ID
- `year` (number, optional): Year for quota (defaults to current year)

#### `getQuotaDetailsByDepartment(depMGID)`
Alternative method to get quota details by department.

```javascript
const response = await SpotAwardAPI.getQuotaDetailsByDepartment('DEPT001');
```

**Parameters:**
- `depMGID` (string): Department Manager ID

#### `getNominationHistory(depMGID)`
**Stored Procedure:** `SpotAwardWF_GetQuotaANDWFDetailsByMGID`

Shows nomination history by award issued count.

```javascript
const response = await SpotAwardAPI.getNominationHistory('DEPT001');
```

### 3. Employee Management Functions

#### `getEmployeeNames(searchCriteria)`
**Stored Procedure:** `[WFSRV_LiveEMPDetails]`

Loads employee names for nomination based on search criteria.

```javascript
const response = await SpotAwardAPI.getEmployeeNames({
  name: 'John',
  department: 'IT',
  designation: 'Developer'
});
```

**Parameters:**
- `searchCriteria` (object): Search filters
  - `name` (string, optional): Employee name
  - `department` (string, optional): Department filter
  - `designation` (string, optional): Designation filter

#### `searchEmployees(filters)`
Advanced employee search with multiple filters.

```javascript
const response = await SpotAwardAPI.searchEmployees({
  name: 'John',
  empId: 'EMP123',
  location: 'Bangalore'
});
```

### 4. Validation Functions

#### `checkNewRequestAllowed(initiatorMEmpID, selectedMGID)`
**Stored Procedure:** `IsNewRequestAllowed`

Checks if a new spot award request is allowed.

```javascript
const response = await SpotAwardAPI.checkNewRequestAllowed('EMP123', 'MGR456');
if (response.success) {
  console.log('Request status:', response.data.NewRequestStatus);
  console.log('Message:', response.data.Msg);
  console.log('Department MGID:', response.data.DepMGID);
}
```

**Parameters:**
- `initiatorMEmpID` (string): Initiator's employee ID
- `selectedMGID` (string): Selected manager/department ID

**Returns:**
- `NewRequestStatus` (boolean): Whether request is allowed
- `Msg` (string): Status message
- `DepMGID` (string): Department manager ID

#### `checkNomineeEligibility(nomineeMEmpID, initiatorMEmpID)`
**Stored Procedure:** `SpotAwardWF_IsNomineeEmpRegularAndUnderEqualLevel`

Checks if nominee is regular and under/equal level of initiator.

```javascript
const response = await SpotAwardAPI.checkNomineeEligibility('NOMINEE123', 'INITIATOR456');
if (response.success) {
  console.log('Nominee eligible:', response.data);
}
```

**Parameters:**
- `nomineeMEmpID` (string): Nominee's employee ID
- `initiatorMEmpID` (string): Initiator's employee ID

**Returns:**
- Boolean indicating eligibility status

### 5. Award Management Functions

#### `submitSpotAwardRequest(requestData)`
**Stored Procedure:** `SpotAwardWF_Master_InsertUpdate`

Submits a new spot award request.

```javascript
const requestData = {
  sAID: 0, // Initial value for new requests
  initiatorMEmpID: 'EMP123',
  nomineeMEmpID: 'NOMINEE456',
  justification: 'Excellent performance in project delivery',
  isGHTInitiated: false,
  isDelivered: false,
  initiatorMGID: 'MGR789'
};

const response = await SpotAwardAPI.submitSpotAwardRequest(requestData);
```

**Parameters:**
- `sAID` (number): Award ID (0 for new requests)
- `initiatorMEmpID` (string): Initiator's employee ID
- `nomineeMEmpID` (string): Nominee's employee ID
- `justification` (string): Justification for the award
- `isGHTInitiated` (boolean): Whether GHT initiated
- `isDelivered` (boolean): Whether award is delivered
- `initiatorMGID` (string): Initiator's manager ID

#### `getSpotAwardDetails(sAID)`
**Stored Procedure:** `SpotAwardWF_GetDataByMasterID`

Gets spot award details by Award ID.

```javascript
const response = await SpotAwardAPI.getSpotAwardDetails('SA001');
```

**Parameters:**
- `sAID` (string): Spot Award ID

### 6. Workflow Functions

#### `updateAwardStatus(sAID, status, comments)`
Updates the status of an award (for workflow management).

```javascript
const response = await SpotAwardAPI.updateAwardStatus('SA001', 'approved', 'Approved by manager');
```

#### `processAwardApproval(sAID, action, comments)`
Processes approval or rejection of an award.

```javascript
const response = await SpotAwardAPI.processAwardApproval('SA001', 'approve', 'Well deserved');
```

#### `getPendingApprovals(empID)`
Gets pending approvals for a user.

```javascript
const response = await SpotAwardAPI.getPendingApprovals('EMP123');
```

## React Hooks

### Basic API State Hook
```javascript
import { useApiState } from '../hooks/useSpotAwardAPI';

const { loading, error, data, execute, reset } = useApiState();

// Execute any API call
const handleApiCall = async () => {
  const result = await execute(() => SpotAwardAPI.checkUserAuthorization('EMP123'));
  console.log('Result:', result);
};
```

### User Authorization Hook
```javascript
import { useUserAuthorization } from '../hooks/useSpotAwardAPI';

const { isAuthorized, loading, error, recheckAuthorization } = useUserAuthorization('EMP123');
```

### Quota Details Hook
```javascript
import { useQuotaDetails } from '../hooks/useSpotAwardAPI';

const { quotaDetails, loading, error, refetchQuota, fetchByDepartment } = useQuotaDetails('EMP123', 2025);
```

### Employee Search Hook
```javascript
import { useEmployees } from '../hooks/useSpotAwardAPI';

const { employees, loading, error, searchEmployees, searchAdvanced } = useEmployees();

// Search employees
const handleSearch = () => {
  searchEmployees({ name: 'John' });
};
```

### Spot Award Form Hook
```javascript
import { useSpotAwardForm } from '../hooks/useSpotAwardAPI';

const {
  formData,
  updateFormData,
  resetForm,
  validateAndSubmit,
  loading,
  error
} = useSpotAwardForm();

// Update form field
updateFormData('initiatorMEmpID', 'EMP123');

// Submit form
const handleSubmit = async () => {
  try {
    const result = await validateAndSubmit();
    console.log('Award submitted:', result);
  } catch (error) {
    console.error('Submission failed:', error);
  }
};
```

## Example Usage

### Complete Form Component
```javascript
import React from 'react';
import { useSpotAwardForm } from '../hooks/useSpotAwardAPI';

const SpotAwardForm = () => {
  const {
    formData,
    updateFormData,
    validateAndSubmit,
    loading,
    error
  } = useSpotAwardForm();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await validateAndSubmit();
      alert('Spot award submitted successfully!');
    } catch (err) {
      console.error('Submission failed:', err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Initiator Employee ID"
        value={formData.initiatorMEmpID}
        onChange={(e) => updateFormData('initiatorMEmpID', e.target.value)}
        required
      />
      
      <input
        type="text"
        placeholder="Nominee Employee ID"
        value={formData.nomineeMEmpID}
        onChange={(e) => updateFormData('nomineeMEmpID', e.target.value)}
        required
      />
      
      <textarea
        placeholder="Justification"
        value={formData.justification}
        onChange={(e) => updateFormData('justification', e.target.value)}
        required
      />
      
      <button type="submit" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit Award'}
      </button>
      
      {error && <div className="error">{error}</div>}
    </form>
  );
};
```

## Error Handling

### API Error Handler
The `handleApiError` function provides standardized error messages:

```javascript
import SpotAwardAPI from '../services/apiclient';

try {
  const response = await SpotAwardAPI.submitSpotAwardRequest(data);
} catch (error) {
  const userFriendlyMessage = SpotAwardAPI.handleApiError(error.message);
  console.error('User message:', userFriendlyMessage);
}
```

### Error Hook
```javascript
import { useErrorHandler } from '../hooks/useSpotAwardAPI';

const { errors, addError, removeError, clearErrors } = useErrorHandler();

// Add an error
addError('Something went wrong');

// Display errors
errors.map(error => (
  <div key={error.id}>
    {error.message}
    <button onClick={() => removeError(error.id)}>×</button>
  </div>
));
```

## Stored Procedures Reference

### 1. SpotAwardWF_IsRMPHGHTH
**Purpose:** Check if user is authorized to initiate request (RM/PH/GH/TH)
**Parameter:** `@InitiatorMEmpID`
**Returns:** Boolean authorization status

### 2. dbo.Spotaward_Get_department_wise_quota_details
**Purpose:** Load quota details by department
**Parameters:** `@MEmpID`, `@Year` (default current year)
**Returns:** Quota information including head count, issued count, balance

### 3. SpotAwardWF_GetQuotaANDWFDetailsByMGID
**Purpose:** Show nomination history by award issued count
**Parameter:** `@DepMGID`
**Returns:** Historical nomination data

### 4. WFSRV_LiveEMPDetails
**Purpose:** Load employee names for nomination (autocomplete)
**Returns:** Employee list with details

### 5. IsNewRequestAllowed
**Purpose:** Check if new request is allowed
**Input Parameters:** `@InitiatorMEmpID`, `@InitiatorMGID`
**Output Parameters:** `@NewRequestStatus`, `@Msg`, `@DepMGID`
**Logic:** Checks quota exhaustion and pipeline count

### 6. SpotAwardWF_IsNomineeEmpRegularAndUnderEqualLevel
**Purpose:** Check if nominee is regular and under/equal level of initiator
**Parameters:** `@NomineeMEmpID`, `@InitiatorMEmpID`
**Returns:** Boolean eligibility status

### 7. SpotAwardWF_Master_InsertUpdate
**Purpose:** Insert/Update nomination details to database
**Parameters:** 
- `@SAID` (Initial value 0)
- `@InitiatorMEmpID`
- `@NomineeMEmpID`
- `@Justification`
- `@ISGHTInitiated`
- `@IsDelivered`
- `@InitiatorMGID`

### 8. SpotAwardWF_GetDataByMasterID
**Purpose:** Load data from local DB based on master ID
**Parameter:** `@SAID`
**Returns:** Complete award details

## API Endpoint Mapping

| Function | HTTP Method | Endpoint | Stored Procedure |
|----------|-------------|----------|------------------|
| checkUserAuthorization | GET | `/api/SpotAward/isAuthorized` | SpotAwardWF_IsRMPHGHTH |
| getQuotaDetails | GET | `/api/SpotAward/GetQuotaDetails` | dbo.Spotaward_Get_department_wise_quota_details |
| getQuotaDetailsByDepartment | GET | `/api/SpotAward/quota/{depMGID}` | - |
| getEmployeeNames | GET | `/api/SpotAward/employees` | WFSRV_LiveEMPDetails |
| checkNewRequestAllowed | POST | `/api/SpotAward/checkNewRequest` | IsNewRequestAllowed |
| checkNomineeEligibility | POST | `/api/SpotAward/checkNomineeEligibility` | SpotAwardWF_IsNomineeEmpRegularAndUnderEqualLevel |
| submitSpotAwardRequest | POST | `/api/SpotAward/submit` | SpotAwardWF_Master_InsertUpdate |
| getSpotAwardDetails | GET | `/api/SpotAward/details/{sAID}` | SpotAwardWF_GetDataByMasterID |

## Best Practices

1. **Always check authorization** before allowing users to submit awards
2. **Validate nominee eligibility** before submission
3. **Check quota availability** to prevent exceeding limits
4. **Handle errors gracefully** with user-friendly messages
5. **Use loading states** to provide feedback during API calls
6. **Cache quota data** when appropriate to reduce API calls
7. **Validate form data** on both client and server side
8. **Implement proper error boundaries** in React components

## Troubleshooting

### Common Issues

1. **Authorization Failed**: Check if user has proper role (RM/PH/GH/TH)
2. **Quota Exceeded**: Verify available quota before submission
3. **Nominee Ineligible**: Ensure nominee is regular employee and at appropriate level
4. **Network Errors**: Check API endpoint and network connectivity
5. **Validation Errors**: Verify all required fields are provided

### Debug Mode
Enable debug mode in `.env`:
```bash
REACT_APP_API_DEBUG=true
```

This will log detailed API request/response information to the console.

## Conclusion

This API integration provides a comprehensive solution for spot award management with proper validation, error handling, and React hooks for easy integration. Follow the documented patterns and best practices for optimal results.
