import { createContext, useState, useContext } from "react";

// Creating the context
const AuthContext = createContext();

// Custom hook to access the AuthContext
export const useAuth = () => useContext(AuthContext);

// Context provider component
export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null); // Holds the logged-in user state

  // Handles user login
  const login = (userData) => {
    setUser(userData);
  };

  // Handles user logout
  const logout = () => {
    setUser(null);
  };

  const [regionActive, setRegionActive] = useState([]); // Stores active regions (custom app state)

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        logout,
        token,
        setToken,
        regionActive,
        setRegionActive,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
