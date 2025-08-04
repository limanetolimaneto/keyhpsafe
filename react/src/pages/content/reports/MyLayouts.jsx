import { useState, useEffect } from "react";
import { useContent } from "../../../context/ContentContext";
import { useAuth } from "../../../context/AuthContext";
import { unlock } from "../../../utils/unlockUtils";

export default function MyLayouts(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();
    return(
        <>
            <h4>CUSTOMIZED LAYOUTS</h4>
            <div className="full-form">
                {unlock(user, 'reports','manage_layout') &&
                    <div className="full-form-left">
                       
                    </div>
                }
                {!unlock(user, 'reports','manage_layout') &&
                    <div className="info-text unlocked">
                        YOUR CURRENT ACCESS LEVEL DOES NOT INCLUDE THIS FEATURE
                    </div>
                }
                {unlock(user, 'reports','manage_layout') &&
                    <div className="full-form-right">
                        <br />
                        
                        <br/><hr/><br/>
                        <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                    </div>
                }
            </div> 
        </>     
    )
}