# Spot Award System - API Integration Guide

## Overview

This guide explains how to use the new API-integrated components in your Spot Award system. The integration includes:

- **Complete API Client** (`src/services/apiclient.js`)
- **React Hooks** (`src/hooks/useSpotAwardAPI.js`)
- **Enhanced Form Component** (`src/components/EnhancedSpotAwardForm.jsx`)
- **Enhanced Quota Component** (`src/components/EnhancedQuotaDetails.jsx`)
- **Complete Workflow Page** (`src/pages/CompleteSpotAwardWorkflow.jsx`)

## API Functions Integrated

### Authorization & Validation
- `checkUserAuthorization()` - SP: SpotAwardWF_IsRMPHGHTH
- `checkNewRequestAllowed()` - SP: IsNewRequestAllowed
- `checkNomineeEligibility()` - SP: SpotAwardWF_IsNomineeEmpRegularAndUnderEqualLevel

### Employee Management
- `getEmployeeNames()` - SP: WFSRV_LiveEMPDetails
- Employee search with real-time suggestions
- Employee validation and eligibility checking

### Quota Management
- `getQuotaDetails()` - SP: Spotaward_Get_department_wise_quota_details
- `getQuotaDetailsByDepartment()` - Department-specific quota lookup
- Real-time quota balance tracking

### Award Submission
- `submitSpotAwardRequest()` - SP: SpotAwardWF_Master_InsertUpdate
- Complete form validation and submission
- Error handling and success feedback

### History & Tracking
- `getNominationHistory()` - SP: SpotAwardWF_GetQuotaANDWFDetailsByMGID
- `getSpotAwardDetails()` - SP: SpotAwardWF_GetDataByMasterID

## Quick Start

### 1. Environment Configuration

Make sure your `.env` file is set up:

```env
VITE_API_BASE_URL=http://your-api-server.com/api
VITE_API_TIMEOUT=30000
VITE_ENABLE_API_LOGGING=true
```

### 2. Using the Complete Workflow

Navigate to `/spot-award-workflow` to see the complete integrated system:

```jsx
// In your routing
<Route path="/spot-award-workflow" element={<CompleteSpotAwardWorkflow />} />
```

### 3. Using Individual Components

#### Enhanced Form with API Integration

```jsx
import EnhancedSpotAwardForm from "./components/EnhancedSpotAwardForm.jsx";

function MyPage() {
  const currentUser = {
    mEmpID: 'EMP001',      // Current user's employee ID
    selectedMGID: 'MGR001', // Department/Manager ID
  };

  const handleSubmission = (result) => {
    if (result.success) {
      console.log('Award submitted:', result.data);
      // Handle success (navigation, notifications, etc.)
    }
  };

  return (
    <EnhancedSpotAwardForm
      onSubmit={handleSubmission}
      initiatorMEmpID={currentUser.mEmpID}
      selectedMGID={currentUser.selectedMGID}
      currentYear={2024}
    />
  );
}
```

#### Enhanced Quota Details

```jsx
import EnhancedQuotaDetails from "./components/EnhancedQuotaDetails.jsx";

function QuotaPage() {
  return (
    <EnhancedQuotaDetails
      mEmpID="EMP001"
      depMGID="MGR001"
      year={2024}
      title="Department Quota Status"
    />
  );
}
```

#### Using the API Hooks Directly

```jsx
import { useSpotAwardAPI, useEmployeeSearch } from "../hooks/useSpotAwardAPI";

function CustomComponent() {
  const {
    loading,
    error,
    checkAuthorization,
    submitSpotAward
  } = useSpotAwardAPI();

  const {
    searchTerm,
    setSearchTerm,
    employees,
    loading: searchLoading
  } = useEmployeeSearch();

  // Use the hooks for custom functionality
}
```

## Features

### 🔐 Authorization Management
- Automatic user authorization checking
- Role-based access control
- Real-time permission validation

### 👥 Employee Search & Selection
- Real-time employee search with debouncing
- Dropdown selection with employee details
- Automatic eligibility validation

### 📊 Quota Management
- Real-time quota tracking
- Department-wise quota details
- Visual progress indicators
- Usage alerts and warnings

### ✅ Form Validation
- Comprehensive form validation
- API-based eligibility checking
- Error handling and user feedback

### 📝 Submission Tracking
- Submission confirmation
- Local history tracking
- Success/error notifications

## API Error Handling

The system includes comprehensive error handling:

```jsx
// Errors are automatically formatted and displayed
// You can access them through the hooks:
const { error, clearError } = useSpotAwardAPI();

// Clear errors manually if needed
clearError();
```

## Customization

### Styling
All components use CSS modules and inline styles. You can:
- Modify the existing CSS module files
- Override styles via props
- Create custom styled versions

### API Configuration
Update `src/services/apiclient.js` to modify:
- API endpoints
- Request/response formatting
- Error handling logic
- Timeout settings

### Form Behavior
Customize form behavior by:
- Modifying validation rules in components
- Adding custom fields
- Implementing custom submission logic

## Testing Routes

Access these routes to test the integration:

- `/spot-award-workflow` - Complete workflow with all features
- `/enhanced-ninth` - Simple enhanced form example
- Your existing routes still work: `/first`, `/second`, etc.

## Data Flow

1. **User Authentication**: System checks user authorization
2. **Employee Search**: Real-time search with API validation
3. **Eligibility Check**: Validates nominee eligibility
4. **Quota Validation**: Ensures quota availability
5. **Form Submission**: Submits to API with full validation
6. **Confirmation**: Success feedback and history tracking

## Next Steps

1. **Test the Integration**: Use the `/spot-award-workflow` route
2. **Update User Data**: Replace mock user data with real authentication
3. **Customize Styling**: Modify components to match your design
4. **Add Features**: Extend components for additional functionality
5. **Connect Real Backend**: Update API endpoints in `.env`

## Troubleshooting

### Common Issues

1. **Authorization Failures**: Check user IDs and API endpoints
2. **Search Not Working**: Verify employee search API configuration
3. **Quota Data Missing**: Ensure quota API returns expected format
4. **Submission Errors**: Check form validation and API request format

### Debug Mode

Enable API logging in `.env`:
```env
VITE_ENABLE_API_LOGGING=true
```

This will log all API requests and responses to the browser console.

## Support

The integration maps directly to your documented stored procedures:
- All 8 documented SPs are implemented
- Parameters match your documentation exactly
- Error handling follows your API patterns
- Response formatting is standardized

For issues, check:
1. Browser console for API errors
2. Network tab for failed requests
3. Component error boundaries for React issues
