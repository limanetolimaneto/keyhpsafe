import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import DropdownMenu from "../components/DropdownMenu";
import Content from "../components/Content";
import { useContent } from "../context/ContentContext";
import { useEffect } from "react";
import axios from "axios";
import { Link } from "react-router";

// This component renders the main system layout after login
// It includes the top bar, menu, dynamic content area, and footer
const Desktop = () => {
  const { user, logout, token, regionActive, setRegionActive } = useAuth();
  const {startGuidance, setStartGuidance, menu } = useContent();

  // Redirect to login if user is not authenticated
  if (!user) {
    return <Navigate to="/" />;
  }

  // Set the active region when the component mounts
  useEffect(() => {
    setRegionActive([user.region]);
    
  }, []);

  return (
    <div className="body">

      {/* Top bar with logo and logout button */}
      <div className="top">
        <Link to="/test">
          <img src="http://getdata.local/storage/image/keyhpsafe_logo.png" alt="getdata" />
        </Link>
        <button onClick={(e) => { e.preventDefault(); logout(); }}>LOGOUT</button>
      </div>

      {/* User and region information display */}
      <div className="div-menu-background">
        <div className="regionDisplay">
          <i>Region</i> - <b>{regionActive.map((val) => val.name)}</b>
        </div>
        <div className="userEmailDisplay">
          <i>User</i> - <b>{user.email}</b>
        </div>
      </div>

      {/* Main menu for navigation */}
      <DropdownMenu />

      {/* Main content area (displays current selected page) */}
      <div className="content">
        <Content />
      </div>
      {/* Footer */}
      <div className="footer">
        @n@lysis Getdata
      </div>
    </div>
  );
};

export default Desktop;
