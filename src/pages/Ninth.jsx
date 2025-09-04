import { useState } from "react";
import "../App.css";
import Navbar from "../components/Navbar.jsx";
import Avatars9 from "../components/Avatars9.jsx";
import SpotAwardRequest from "../components/SpotAwardRequest9.jsx";

function Ninth() {
  const [count, setCount] = useState(0);
  
  // Mock user data - in real app, this would come from authentication/session
  const [currentUser] = useState({
    mEmpID: 'EMP001', // Replace with actual user ID from auth
    selectedMGID: 'MGR001', // Replace with actual manager/department ID
    departmentName: 'Information System & AI Data',
    isLoggedIn: true
  });

  return (
    <>
      <Navbar />
      <Avatars9 />
      <SpotAwardRequest 
        initiatorMEmpID={currentUser.mEmpID}
        selectedMGID={currentUser.selectedMGID}
      />
    </>
  );
}

export default Ninth;
