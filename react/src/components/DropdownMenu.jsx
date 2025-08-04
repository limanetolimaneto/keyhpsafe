import { useState } from "react";
import { motion } from "framer-motion";
import { useContent } from "../context/ContentContext";

// Static list of menu sections and their corresponding submenus
const menuItems = [
  {
    title: "RECORDS",
    submenus: ["REGION", "CATEGORY", "INCIDENT"],
  },
  {
    title: "OCCURRENCES",
    submenus: ["DATA MANAGE"],
  },
  {
    title: "CASE ENTITIES",
    submenus: ["ENTITY GROUP", "ENTITY TYPE", "ENTITIES"],
  },
  {
    title: "REPORTS",
    submenus: ["OCCURRENCES X MONTH", "MY LAYOUTS"],
  },
  {
    title: "PROFILES",
    submenus: ["USERS", "ACCESS"],
  },
];

export default function DropdownMenu() {
  const { setMenu } = useContent(); // Access menu state from context

  // Handle submenu item click and define routing behavior
  const handleClick = (menuTitle, subMenuTitle) => {
    const command = `${menuTitle}${subMenuTitle}`;
    switch (command) {
      case "RECORDSREGION":
        setMenu("listRegion");
        break;
      case "RECORDSCATEGORY":
        setMenu("listCategory");
        break;
      case "RECORDSINCIDENT":
        setMenu("listIncident");
        break;
      case "OCCURRENCESDATA MANAGE":
        setMenu("occurrence");
        break;
      case "CASE ENTITIESENTITY GROUP":
        setMenu("entityGroup");
        break;
      case "CASE ENTITIESENTITY TYPE":
        setMenu("entityType");
        break;
      case "CASE ENTITIESENTITIES":
        setMenu("entities");
        break;
      case "REPORTSOCCURRENCES X MONTH":
        setMenu("reportOccMonth");
        break;
      case "REPORTSMY LAYOUTS":
        setMenu("myLayouts");
        break;
      case "PROFILESUSERS":
        setMenu("listUser");
        break;
      case "PROFILESACCESS":
        setMenu("accessLevel");
        break;
      default:
        break;
    }
  };

  const [activeIndex, setActiveIndex] = useState(null); // Tracks the currently hovered menu item

  return (
    <div className="div-menu">
      <ul>
        {menuItems.map((item, index) => (
          <li
            key={index}
            onMouseEnter={() => setActiveIndex(index)} // Show submenu on hover
            onMouseLeave={() => setActiveIndex(null)}  // Hide submenu on mouse leave
          >
            <button>{item.title}</button>
            {activeIndex === index && (
              <motion.ul
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 10 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {item.submenus.map((submenu, subIndex) => (
                  <li key={subIndex} onClick={() => handleClick(item.title, submenu)}>
                    {submenu}
                  </li>
                ))}
              </motion.ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
