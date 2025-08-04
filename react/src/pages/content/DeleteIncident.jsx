import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

export default function DeleteIncident(){
// == REACT HOOKS ========================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setNotification} = useContent();

// == OBJETOS ==============================================
    // == OBJETO PARA LISTAR INCIDENTS NO SELECT ==
        const [incidentList, setIncidentList] = useState([])
    
    // == OBJETO PARA ENVIO DO INCIDENT A SER ATUALIZADO ==
        const [objDelete, setObjDelete] = useState({
            id:0,
            name:'',
            description:'',
            category:''
        }) 
        
// == FUNCOES ==============================================
    // == ATUALIZA O OBJETO objDelete PELO EVENTO DO SELECT ==
        const handleObjDelete = (event) =>{
            const selectedOption = event.target.options[event.target.selectedIndex];
            setObjDelete((data)=>({...data,
                id: event.target.value || 0,
                name: selectedOption.getAttribute('name'),
                description: selectedOption.getAttribute('description') || "",
                category: selectedOption.getAttribute('category')
            }))  
        }

    // == ATUALIZA O OBJETO objDelete COM O VALOR INSERIDO NOS INPUTS ==
        const handleIncident = (event) =>{
            const {name, value} = event.target
                setObjDelete((data)=>({
                    ...data,
                    [name] : value           
            }))
        }

    // == FAZ O ENVIO DA REQUISICAO delete ==
        const deleteIncident = async () => {
            try{
                const response = await axios.delete(`http://getdata.local/api/incident/${objDelete.id}`, {
                    params: { db_name: user.db_name},
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    // console.log(response.data)
                    if(response.status==200){
                        setIncidentList(response.data.content[1])
                        setNotification({
                            frame:true,
                            title:'Incident deleted successfully',
                            message:`The Incident ${response.data.content[0]} was deleted`
                        })
                    }
            } catch (error) {
                if (error.response) {
                    setNotification({
                        frame:true,
                        title: error.response.data.message,
                        message: error.response.data.content
                    })
                }
            }
        }

    // == EXIBE ALERTA E CHAMA A FUNCAO deleteIncident ==
        const handleConfirm = () => {
            if(objDelete.id==0){
                setNotification({
                    frame:true,
                    title:'Error validating incident',
                    message:'Please choose an incident to delete.' 
                })
            }else{
                setNotification({
                    frame:true,
                    title:`Are you sure you want to delete the incident ${objDelete.name} ?`,
                    message: 'This action is irreversible.',
                    functionExist:true,
                    functionData: deleteIncident
                })
            }
        }

// ==  HOOK useEffect ======================================
    useEffect(() => {    
        const data = async() =>{
            try {
                const response = await axios.get('http://getdata.local/api/incident',{
                    params: { db_name: user.db_name },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                // console.log(response.data.content)
                setIncidentList(response.data.content)
                                 
            } catch (error) {
                console.error('Erro ao buscar as regiões:', error);
            }
        };
        data();
    },[])


    return(
        <>
           <h4>EDIT INCIDENT</h4>
            <div className="full-form">
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="incidents-new-cols">
                            <p>
                                <select className="editRegion-slt" onChange={(event) => handleObjDelete(event)}>
                                        <option 
                                            value={Number(0)}
                                            name=''
                                            description=''
                                            category=''
                                            >CHOOSE AN INCIDENT</option>
                                        {
                                           
                                            incidentList.map((item)=>(
                                                <option 
                                                    key={item.id} 
                                                    value={item.id}
                                                    name={item.name}
                                                    description={item.description || ""}
                                                    category={item.category.name || ""}
                                                >{item.name}</option>
                                            ))
                                        }
                                </select>
                            </p>
                            <p>
                                <label>NAME</label><br />
                                <input type="text" 
                                    name='name' 
                                    onChange={(event) => handleIncident(event)} 
                                    value={objDelete.name}
                                    disabled
                                />
                            </p>
                            <p>
                                <label>DESCRIPTION</label><br />
                                <input type="text" className="full-form-input-description" 
                                    name='description' 
                                    onChange={(event) => handleIncident(event)} 
                                    value={objDelete.description}
                                    disabled
                                />
                            </p>
                            <p>
                                <label>CATEGORY</label><br />
                                <input type="text" 
                                    name='category' 
                                    onChange={(event) => handleIncident(event)} 
                                    value={objDelete.category}
                                    disabled
                                />
                            </p>
                        </div>
                    </div>
                </div>
                <div className="full-form-right">
                <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listIncident')}>LIST</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newIncident')}>ADD NEW</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editIncident')}>EDIT</button>
                    <button type='button' className="btn-nav-active" >DELETE</button>
                    <br /><hr /><br />
                    <button className="tool-btn-save" onClick={() => handleConfirm()}>CONFIRM</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div>
        </>          
    )
}