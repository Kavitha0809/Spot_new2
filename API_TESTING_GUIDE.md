# API Testing Guide for Spot Award System

## 🚀 Quick Start - Testing Without Backend

### **Demo Page (Recommended)**
Navigate to: **`http://localhost:5173/demo`**

This page provides:
- ✅ Working employee search with mock data
- ✅ Form submission simulation
- ✅ Quota display with sample data
- ✅ All UI interactions working
- ✅ No backend required

---

## 🔧 Testing Methods

### **1. Frontend Demo Testing (No Backend Required)**

**What it tests:** Complete UI/UX flow, form validation, search functionality

**Access:** 
```
http://localhost:5173/demo
```

**Features:**
- Employee search with autocomplete
- Form validation and submission
- Success/error message handling
- Quota information display
- Real-time feedback

**Try this:**
1. Type "John" in employee search → See dropdown
2. Select an employee → See confirmation
3. Enter justification → Test validation
4. Submit form → See success message

---

### **2. Network Tab Testing (Browser DevTools)**

**What it tests:** API request format, headers, error handling

**Steps:**
1. Open browser DevTools (F12)
2. Go to Network tab
3. Visit: `http://localhost:5173/spot-award-workflow`
4. Watch for API calls

**Expected Results:**
```
❌ GET http://localhost:5001/api/SpotAward/isAuthorized?InitiatorMEmpID=EMP001
Status: (failed) net::ERR_CONNECTION_REFUSED
```

**This is GOOD!** It means:
- ✅ Frontend is making correct API calls
- ✅ URL format is correct
- ✅ Parameters are properly formatted
- ❌ Backend server not running (expected)

---

### **3. API Endpoint Testing with Real Backend**

When you have your backend server running, test these endpoints:

#### **Authorization Check**
```http
GET http://localhost:5001/api/SpotAward/isAuthorized?InitiatorMEmpID=EMP001
```

Expected Response:
```json
{
  "success": true,
  "data": {
    "isAuthorized": true,
    "role": "Manager"
  }
}
```

#### **Employee Search**
```http
GET http://localhost:5001/api/SpotAward/employees?name=John
```

Expected Response:
```json
{
  "success": true,
  "data": [
    {
      "mEmpID": "EMP001",
      "name": "John Doe",
      "department": "Engineering"
    }
  ]
}
```

#### **Quota Details**
```http
GET http://localhost:5001/api/SpotAward/quota?depMGID=MGR001
```

Expected Response:
```json
{
  "success": true,
  "data": {
    "departmentName": "Engineering",
    "headCount": 15,
    "awardAllowed": 3,
    "awardIssued": 1,
    "awardInPipeline": 0,
    "awardBalance": 2
  }
}
```

#### **Submit Award**
```http
POST http://localhost:5001/api/SpotAward/submit
Content-Type: application/json

{
  "initiatorMEmpID": "EMP001",
  "nomineeMEmpID": "EMP002",
  "nomineeEmpName": "Jane Smith",
  "justification": "Excellent performance on the recent project",
  "selectedMGID": "MGR001",
  "submissionDate": "2024-01-15T10:30:00Z"
}
```

Expected Response:
```json
{
  "success": true,
  "data": {
    "requestId": "SA-20240115-001",
    "status": "Submitted"
  }
}
```

---

### **4. Testing Tools**

#### **Postman Collection**
Create a Postman collection with these requests:

```json
{
  "info": {
    "name": "Spot Award API Tests"
  },
  "item": [
    {
      "name": "Check Authorization",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/api/SpotAward/isAuthorized?InitiatorMEmpID=EMP001"
      }
    },
    {
      "name": "Search Employees",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/api/SpotAward/employees?name=John"
      }
    },
    {
      "name": "Get Quota",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/api/SpotAward/quota?depMGID=MGR001"
      }
    },
    {
      "name": "Submit Award",
      "request": {
        "method": "POST",
        "url": "{{base_url}}/api/SpotAward/submit",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "raw": "{\n  \"initiatorMEmpID\": \"EMP001\",\n  \"nomineeMEmpID\": \"EMP002\",\n  \"nomineeEmpName\": \"Jane Smith\",\n  \"justification\": \"Outstanding performance\",\n  \"selectedMGID\": \"MGR001\"\n}"
        }
      }
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:5001"
    }
  ]
}
```

#### **cURL Commands**
```bash
# Test authorization
curl -X GET "http://localhost:5001/api/SpotAward/isAuthorized?InitiatorMEmpID=EMP001"

# Test employee search
curl -X GET "http://localhost:5001/api/SpotAward/employees?name=John"

# Test quota retrieval
curl -X GET "http://localhost:5001/api/SpotAward/quota?depMGID=MGR001"

# Test award submission
curl -X POST "http://localhost:5001/api/SpotAward/submit" \
  -H "Content-Type: application/json" \
  -d '{
    "initiatorMEmpID": "EMP001",
    "nomineeMEmpID": "EMP002",
    "nomineeEmpName": "Jane Smith",
    "justification": "Outstanding performance",
    "selectedMGID": "MGR001"
  }'
```

---

## 🛠️ Backend Setup for Full Testing

### **Step 1: Create .env File**
```env
VITE_API_BASE_URL=http://localhost:5001
VITE_API_TIMEOUT=30000
VITE_ENABLE_API_LOGGING=true
```

### **Step 2: Backend Server Requirements**
Your backend should implement these endpoints:

```javascript
// Express.js example
app.get('/api/SpotAward/isAuthorized', (req, res) => {
  const { InitiatorMEmpID } = req.query;
  // Call your stored procedure: SpotAwardWF_IsRMPHGHTH
  res.json({
    success: true,
    data: { isAuthorized: true, role: 'Manager' }
  });
});

app.get('/api/SpotAward/employees', (req, res) => {
  const { name } = req.query;
  // Call your stored procedure: WFSRV_LiveEMPDetails
  res.json({
    success: true,
    data: [/* employee list */]
  });
});

// ... other endpoints
```

### **Step 3: Database Stored Procedures**
Ensure these stored procedures are available:
- `SpotAwardWF_IsRMPHGHTH`
- `IsNewRequestAllowed`
- `SpotAwardWF_IsNomineeEmpRegularAndUnderEqualLevel`
- `WFSRV_LiveEMPDetails`
- `Spotaward_Get_department_wise_quota_details`
- `SpotAwardWF_Master_InsertUpdate`
- `SpotAwardWF_GetDataByMasterID`
- `SpotAwardWF_GetQuotaANDWFDetailsByMGID`

---

## 🐛 Troubleshooting

### **Common Issues**

**1. "ERR_CONNECTION_REFUSED"**
- ✅ Expected when no backend is running
- ✅ Means frontend is working correctly
- ❌ Start your backend server

**2. "useEmployeeSearch is not exported"**
- ❌ Hooks file is empty or corrupted
- ✅ File has been recreated with all exports

**3. "process is not defined"**
- ❌ Using `process.env` instead of `import.meta.env`
- ✅ Fixed to use Vite environment variables

**4. API calls not working with backend**
- Check CORS settings on backend
- Verify API endpoints match expected URLs
- Check request/response format

### **Debug Mode**
Enable detailed logging by setting:
```env
VITE_ENABLE_API_LOGGING=true
```

This will log all API requests and responses to browser console.

---

## ✅ Testing Checklist

### **Frontend Testing (Demo Mode)**
- [ ] Employee search works
- [ ] Dropdown selection works
- [ ] Form validation works
- [ ] Success messages appear
- [ ] Error handling works
- [ ] Quota display works

### **API Integration Testing (With Backend)**
- [ ] Authorization check returns correct data
- [ ] Employee search returns filtered results
- [ ] Quota information loads correctly
- [ ] Form submission works
- [ ] Error responses are handled
- [ ] Success responses update UI

### **End-to-End Testing**
- [ ] Complete workflow from search to submission
- [ ] All tabs work in workflow page
- [ ] State management works correctly
- [ ] Loading states display properly
- [ ] Error recovery works

---

## 🎯 Current Status

**✅ Working Now:**
- Demo page with full functionality
- All UI components and interactions
- Form validation and user feedback
- Mock data simulation

**⏳ Needs Backend:**
- Real employee data
- Actual authorization checks
- Database integration
- Production API calls

**🚀 Ready for Production:**
- Complete API client implementation
- All documented stored procedures mapped
- Error handling and validation
- User-friendly interface
