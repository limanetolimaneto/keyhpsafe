import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../context/AuthContext";


export default function ListPerson(){
    const{token}=useAuth();
    const [incidentList, setIncidentList] = useState([])
    const {setMenu, setPop} = useContent();
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
    useEffect(() => {
        const data = async() =>{
            try {
                const response = await axios.get('http://getdata.local/api/incident',{
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                // console.log(response.data.content)
                setIncidentList(response.data.content)
            } catch (error) {
                console.error('Erro ao buscar incidents:', error);
            }
        };
        data();
    },[]);
    return(
        <>
            <h4>LIST PERSON</h4>
            <div className="list-grid">            
                <div className="list-left">
                <table className="regionTable">
                        <thead>
                            <tr>
                                <th>ID</th><th>NAME</th><th>CATEGORY</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* {
                                incidentList.map((item)=>(
                                    <tr key={item.id}><td>{item.id}</td><td>{item.name}</td><td>{item.category.name}</td></tr>
                                ))
                            } */}
                       
                        </tbody>
                    </table>  
                  
                    
                </div>
                <div className="list-right">
                    <br />
                    <button type='button' className="btn-nav-active">LIST</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newPerson')}>ADD NEW</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editPerson')}>EDIT</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deletePerson')}>DELETE</button>
                    <br /><hr /><br />

                    {/* <button className="tool-btn-incident" onClick={() => handlePopClick('incidents')}>LIST INCIDENTS</button> */}
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div>       
        </>          
    )
}