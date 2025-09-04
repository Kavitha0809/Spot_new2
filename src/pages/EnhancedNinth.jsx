import { useState } from "react";
import "../App.css";
import Navbar from "../components/Navbar.jsx";
import Avatars9 from "../components/Avatars9.jsx";
import EnhancedSpotAwardForm from "../components/EnhancedSpotAwardForm.jsx";

function EnhancedNinth() {
  // Mock user data - in real app, this would come from authentication/session
  const [currentUser] = useState({
    mEmpID: 'EMP001', // Replace with actual user ID from auth
    selectedMGID: 'MGR001', // Replace with actual manager/department ID
    isLoggedIn: true
  });

  const handleSpotAwardSubmit = (submissionResult) => {
    console.log('Spot Award Submission Result:', submissionResult);
    
    if (submissionResult.success) {
      // Handle successful submission
      console.log('Successfully nominated:', submissionResult.employeeName);
      console.log('Award data:', submissionResult.data);
      
      // You could navigate to a success page, update state, etc.
      // For example:
      // navigate('/submission-success');
      // or update parent component state
      // setLastSubmission(submissionResult);
    } else {
      // Handle submission error (this is handled within the form component)
      console.error('Submission failed');
    }
  };

  if (!currentUser.isLoggedIn) {
    return (
      <>
        <Navbar />
        <div style={{ padding: '20px', textAlign: 'center' }}>
          Please log in to access the Spot Award system.
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Avatars9 />
      <div style={{ padding: '20px' }}>
        <h2>Submit Spot Award Nomination</h2>
        <EnhancedSpotAwardForm
          onSubmit={handleSpotAwardSubmit}
          initiatorMEmpID={currentUser.mEmpID}
          selectedMGID={currentUser.selectedMGID}
          currentYear={new Date().getFullYear()}
        />
      </div>
    </>
  );
}

export default EnhancedNinth;
