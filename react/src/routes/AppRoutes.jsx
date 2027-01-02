// React and React Router imports
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Page components
import Home from "../pages/Home";
import Desktop from "../pages/Desktop";
import Dashboard from "../pages/content/dashboard/Dashboard";
// import Test from "../tests/Test";

// Context provider
import { ContentProvider } from "../context/ContentContext";

// Defines the main application routes
// This component should be loaded at the top level of the app (e.g., inside App.jsx)
const AppRoutes = () => {
  return (
    <Router>
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/desktop" element={<ContentProvider><Desktop /></ContentProvider>} />
            <Route path="/dashboard" element={<Dashboard/>} />
            {/* <Route path="/test" element={<Test/>} /> */}
        </Routes>
    </Router>
  );
};

export default AppRoutes;
