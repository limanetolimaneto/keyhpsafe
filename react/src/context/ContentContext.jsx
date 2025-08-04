import { createContext, useState, useContext } from "react";

// Creating the context
const ContentContext = createContext();

// Custom hook to access the ContentContext
export const useContent = () => useContext(ContentContext);

// Context provider component
export const ContentProvider = ({ children }) => {
  // Notification state: handles alerts, messages, and optional actions
  const [notification, setNotification] = useState({
    frame: false,
    title: '',
    message: '',
    functionExist: false,
    functionData: '',
    inputFile: '',
  });

  // Pop-up state: used for modal-like UI elements
  const [pop, setPop] = useState({
    frame: false,
    name: '',
    areaSelector: '',
    regionCenterlat:'',
    regionCenterlon:'',
    occ: '',
    setOcc: '',
  });

  // Data temporarily stored before import (e.g., form or file content)
  const [preImported, setPreImported] = useState({
    id: '',
    date: '',
    time: '',
    user: '',
    location: '',
    landmark: '',
    media: '',
    description: '',
  });

  // Entity list: used to hold loaded or processed data (e.g., items, entries)
    const [ent, setEnt] = useState([]);

  // Current active menu or view
    const [menu, setMenu] = useState("default");

  // Display Alert related to difamatory language
    const [shup, setShup] = useState(true)
  
  // Used to start randomic guidances list
    const [startGuidance, setStartGuidance] = useState(0)
  return (
    <ContentContext.Provider
      value={{
        menu,
        setMenu,
        pop,
        setPop,
        notification,
        setNotification,
        preImported,
        setPreImported,
        ent,
        setEnt,
        shup,
        setShup,
        startGuidance, 
        setStartGuidance
      }}
    >
      {children}
    </ContentContext.Provider>
  );
};
