import { useContent } from "../context/ContentContext";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

// COMPONENTE PAREA TESTES
import Test from "../tests/Test";

import Occurrence from '../pages/content/occurrences/Occurrence';
import ListOccurrence from '../pages/content/occurrences/ListOccurrence';
import EditOccurrence from '../pages/content/occurrences/EditOccurrence';
import PreOccurrence from '../pages/content/occurrences/PreOccurrence'; 
import Dashboard from "../pages/content/dashboard/Dashboard";

import NewRegion from "../pages/content/NewRegion";
import ListRegion from "../pages/content/ListRegion";
import EditRegion from "../pages/content/EditRegion";
import DeleteRegion from "../pages/content/DeleteRegion";
import Zones from "../pages/content/Zones";

import NewCategory from "../pages/content/NewCategory";
import ListCategory from "../pages/content/ListCategory";
import EditCategory from "../pages/content/EditCategory";
import DeleteCategory from "../pages/content/DeleteCategory";

import NewIncident from "../pages/content/NewIncident";
import ListIncident from "../pages/content/ListIncident";
import EditIncident from "../pages/content/EditIncident";
import DeleteIncident from "../pages/content/DeleteIncident";

import Default from "../pages/content/Default";

import Filters from "./popups/Filters";
import Columns from "./popups/Columns";
import Incidents from "./popups/Incidents";
import Regions from "./popups/Regions";
import Categories from "./popups/Categories";
import ImportPreOccurrence from './popups/ImportPreOccurrence'; 
import AreaSelectorPopup from "./popups/AreaSelectorPopup";
import Entity from "./popups/Entity";

import ListPerson from "../pages/content/ListPerson";
import NewPerson from "../pages/content/NewPerson";

import ListUser from "../pages/content/users-access/ListUser";
import NewUser from "../pages/content/users-access/NewUser";
import DeleteUser from "../pages/content/users-access/DeleteUser";

import Access from "../pages/content/users-access/Access";
import NewAccess from "../pages/content/users-access/NewAccess";
import UserAccess from "../pages/content/users-access/UserAccess";
import DeleteAccess from "../pages/content/users-access/DeleteAccess";
import MyProfile from "../pages/content/users-access/MyProfile";

import Entities from "../pages/content/entities/Entities";
import EntityGroup from "../pages/content/entities/EntityGroup";
import EntityType from "../pages/content/entities/EntityType";
import NewEntityType from "../pages/content/entities/NewEntityType";
import NewEntityGroup from "../pages/content/entities/NewEntityGroup";
import NewEntity from "../pages/content/entities/NewEntity";
import DeleteEntity from "../pages/content/entities/DeleteEntity";
import DeleteEntityType from "../pages/content/entities/DeleteEntityType";
import DeleteEntityGroup from "../pages/content/entities/DeleteEntityGroup";

import OccMonth from "../pages/content/reports/OccMonth";
import MyLayouts from "../pages/content/reports/MyLayouts";

import { unlock } from "../utils/unlockUtils";

export default function Content() {
    const { menu, pop, notification, setNotification } = useContent();
    const {user} = useAuth()
    return (
        <>
        {/* Renders the Notification component imported from the useContext context, used to display standard backend response messages. */}
            { notification.frame===true &&(
                <div className="notification-back">
                    <div className="notification">
                        <h3>{notification.title}</h3>
                        {notification.message}
                        <p>
                        {notification.functionExist &&
                            <button className="notification-btn" onClick={()=> setNotification({ frame: false })}>QUIT</button>
                        }
                     
                        <button className="notification-btn" 
                            onClick = { () => {
                                        if (notification.functionExist && typeof notification.functionData === 'function') {
                                            notification.functionData(); // Executa a função
                                        }
                                            setNotification({ frame: false }); // Fecha a notificação
                                        }}
                            >
                            OK
                        </button>  
                        </p>
                           {notification.inputFile &&
                            notification.inputFile
                        }
                    </div>
                </div>
            )}
           
        {/* Renders the Popup component (an auxiliary screen for extra features). */}
            
            
            {menu === 'test' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.1 }}>
                    <Test />
                </motion.div>
            )}
            {menu === 'default' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.1 }}>
                    <Default />
                </motion.div>
            )}


            {menu === 'occurrence' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}
                    >
                        {unlock(user, 'occurrences', 'list')  && 
                            <Occurrence />
                        }
                        {!unlock(user, 'occurrences', 'list')  && 
                            <>
                                <h4>OCCURRENCE MANAGEMENT</h4>
                                <div className="info-text unlocked">
                                    YOUR CURRENT ACCESS LEVEL DOES NOT INCLUDE THIS FEATURE
                                </div>
                            </>
                        }
                </motion.div>
            )}
            {menu === 'listOccurrence' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <ListOccurrence />
                </motion.div>
            )}
            {menu === 'editOccurrence' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <EditOccurrence />
                </motion.div>
            )}
            {menu === 'preOccurrence' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <PreOccurrence />
                </motion.div>
            )}


            {menu === 'newRegion' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <NewRegion />
                </motion.div>
            )}
            {menu === 'listRegion' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <ListRegion />
                </motion.div>
            )}
            {menu === 'editRegion' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <EditRegion />
                </motion.div>
            )}
            {menu === 'deleteRegion' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <DeleteRegion />
                </motion.div>
            )}
            {menu === 'zones' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <Zones />
                </motion.div>
            )}
            {menu === 'newCategory' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <NewCategory />
                </motion.div>
            )}
            {menu === 'listCategory' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <ListCategory />
                </motion.div>
            )}
            {menu === 'editCategory' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <EditCategory />
                </motion.div>
            )}
             {menu === 'deleteCategory' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <DeleteCategory />
                </motion.div>
            )}
            {menu === 'newIncident' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <NewIncident />
                </motion.div>
            )}
             {menu === 'listIncident' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <ListIncident />
                </motion.div>
            )}
             {menu === 'editIncident' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <EditIncident />
                </motion.div>
            )}
            {menu === 'deleteIncident' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <DeleteIncident />
                </motion.div>
            )}
            {menu === 'listPerson' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <ListPerson />
                </motion.div>
            )}
            {menu === 'newPerson' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <NewPerson />
                </motion.div>
            )}
          
            
            {menu === 'entityGroup' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <EntityGroup />
                </motion.div>
            )}
            {menu === 'entityType' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <EntityType />
                </motion.div>
            )}
            {menu === 'entities' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <Entities />
                </motion.div>
            )}
            {menu === 'newEntityType' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <NewEntityType />
                </motion.div>
            )}
            {menu === 'newEntityGroup' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <NewEntityGroup />
                </motion.div>
            )}
            {menu === 'newEntity' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <NewEntity />
                </motion.div>
            )}
            {menu === 'deleteEntity' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <DeleteEntity />
                </motion.div>
            )}
            {menu === 'deleteEntityType' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <DeleteEntityType />
                </motion.div>
            )}
            {menu === 'deleteEntityGroup' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <DeleteEntityGroup />
                </motion.div>
            )}
            {menu === 'dashboard' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <Dashboard />
                </motion.div>
            )}

           
            {menu === 'listUser' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <ListUser />
                </motion.div>
            )}
            {menu === 'newUser' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <NewUser />
                </motion.div>
            )}
            {menu === 'deleteUser' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <DeleteUser />
                </motion.div>
            )}
            {menu === 'myProfile' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <MyProfile />
                </motion.div>
            )}

            {menu === 'accessLevel' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <Access />
                </motion.div>
            )}
            {menu === 'newAccessLevel' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <NewAccess />
                </motion.div>
            )}
            {menu === 'userAccess' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <UserAccess />
                </motion.div>
            )}
            {menu === 'deleteAccess' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.8 }}>
                        <DeleteAccess />
                </motion.div>
            )}
            
            {menu === 'reportOccMonth' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.1 }}>
                    <OccMonth />
                </motion.div>
            )}
            {menu === 'myLayouts' && (
                <motion.div 
                    className="content-main"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 0.1 }}>
                    <MyLayouts />
                </motion.div>
            )}
            
        {/* Renders the main component of the data management screen, including listing, editing, and inserting records for each database table. */}
            <div className={(pop.frame===false)?'pop-content-none':'pop-content_back'}>
                <div className={(pop.frame===false)?'pop-content-none':'pop-content'}>
                {pop.name ==='filters' && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        transition={{ duration: 0.8 }}>
                            <Filters />
                    </motion.div>
                    )
                }
                {pop.name ==='columns' && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        transition={{ duration: 0.8 }}>
                            <Columns />
                    </motion.div>
                    )
                }
                {pop.name ==='incidents' && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        transition={{ duration: 0.8 }}>
                            <Incidents />
                    </motion.div>
                    )
                }
                {pop.name ==='regions' && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        transition={{ duration: 0.8 }}>
                            <Regions />
                    </motion.div>
                    )
                }
                {pop.name ==='categories' && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        transition={{ duration: 0.8 }}>
                            <Categories />
                    </motion.div>
                    )
                }
                {pop.name ==='importPreOccurrence' && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        transition={{ duration: 0.8 }}>
                            <ImportPreOccurrence />
                    </motion.div>
                    )
                }
                {pop.name ==='areaSelector' && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        transition={{ duration: 0.8 }}>
                            <AreaSelectorPopup />
                    </motion.div>
                    )
                }
                {pop.name ==='entityCase' && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        transition={{ duration: 0.8 }}>
                            <Entity />
                    </motion.div>
                    )
                }
                </div>
             
            </div>
        </>
    )
}