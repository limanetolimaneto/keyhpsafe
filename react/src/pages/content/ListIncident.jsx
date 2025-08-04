import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { unlock } from "../../utils/unlockUtils";

export default function ListIncident(){
// == REACT HOOKS =================================== 
    const{user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();

// == OBJETOS =======================================
    // == OBJETO USADO PARA LISTAGEM DE INCIDENTS NA TABELA ==
        const [incidentList, setIncidentList] = useState([])
    
// == FUNCOES ======================================
    // == ... ==

// ==  HOOK useEffect ======================================
    useEffect(() => {
        const data = async() =>{
            try {
                const response = await axios.get('http://getdata.local/api/incident',{
                    params: { db_name: user.db_name },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                // console.log(response.data)
                setIncidentList(response.data.content)
            } catch (error) {
                console.error('Erro ao buscar incidents:', error);
            }
        };
        data();
    },[]);
    return(
        <>
            <h4>LIST INCIDENT</h4>
            <div className="full-form">
                {unlock(user, 'incidents','list') &&
                    <div className="full-form-left">
                        <div className="full-form-left-container">
                            <h5>DETAILS</h5>
                            <table className="incidentTable">
                                <thead>
                                    <tr>
                                        <th>ID</th><th>NAME</th><th>CATEGORY</th><th>DESCRIPTION</th>
                                    </tr>
                                </thead>
                            </table>  
                            <div className="incident-scroll">
                                <table className="incidentTable">
                                    <tbody>
                                        {
                                            incidentList.map((item)=>(
                                                <tr key={item.id}><td>{item.id}</td><td>{item.name}</td><td>{item.category.name}</td><td>{item.description}</td></tr>
                                            ))
                                        }
                                    </tbody>
                                </table>

                            </div>
                        </div>

                       
                    </div>
                }
                {!unlock(user, 'incidents','list') &&
                    <div className="info-text unlocked">
                        YOUR CURRENT ACCESS LEVEL DOES NOT INCLUDE THIS FEATURE
                    </div>
                }
                {unlock(user, 'incidents','list') &&
                    <div className="full-form-right">
                        <br />
                        <button type='button' className="btn-nav-active">LIST</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newIncident')}>ADD NEW</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editIncident')}>EDIT</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteIncident')}>DELETE</button>
                        <br /><hr /><br />

                        {/* <button className="tool-btn-incident" onClick={() => handlePopClick('incidents')}>LIST INCIDENTS</button> */}
                        <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                    </div>
                }
            </div>       
        </>          
    )
}