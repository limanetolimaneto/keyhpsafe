import React, { useEffect, useState } from "react";
import { useContent } from "../../context/ContentContext"
import { regionUtil, addNewVisitor } from "../../utils/regionUtil";
import { useAuth } from "../../context/AuthContext";
import { validateEmail } from "../../utils/validateUtil";
import axios from "axios";

export default function EditIncident(){
// == REACT HOOKS ========================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setNotification} = useContent();

// == OBJETOS ==============================================
    // == OBJETO PARA ENVIO DO INCIDENT A SER ATUALIZADO ==
        const [objEdit, setObjEdit] = useState({
            id:0,
            name:'',
            description:'',
            category:''
        }) 
    // == OBJETO PARA LISTAR INCIDENTS NO SELECT ==
        const [incidentList, setIncidentList] = useState([])

// == FUNCOES ==============================================
    // == ATUALIZA O OBJETO objEdit PELO EVENTO DO SELECT ==
        const handleObjEdit = (event) =>{
            const selectedOption = event.target.options[event.target.selectedIndex];
            setObjEdit((data)=>({...data,
                id: event.target.value || 0,
                name: selectedOption.getAttribute('name'),
                description: selectedOption.getAttribute('description') || "",
                category: selectedOption.getAttribute('category')
            }))  
        }

    // == ATUALIZA O OBJETO objEdit COM O VALOR INSERIDO NOS INPUTS ==
        const handleIncident = (event) =>{
            const {name, value} = event.target
                setObjEdit((data)=>({
                    ...data,
                    [name] : value           
            }))
        }

    // == FAZ O ENVIO DA REQUISICAO PUT ==
        const editIncident = async () => {
            try{
                const response = await axios.put(`http://getdata.local/api/incident/${objEdit.id}`, objEdit, {
                    params: { db_name: user.db_name},
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    // console.log(response.data)
                    if(response.status==200){
                        setIncidentList(response.data.content[1])
                        setNotification({
                            frame:true,
                            title:'Incident Updated Successfully',
                            message:`The Incident ${response.data.content[0]} was updated`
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
        
    // == EXIBE ALERTA E CHAMA A FUNCAO editIncident ==
        const handleConfirm = () => {
            if(objEdit.id==0){
                setNotification({
                    frame:true,
                    title:'Error validating incident',
                    message:'Please choose an incident to edit.' 
                })
            }else{
                setNotification({
                    frame:true,
                    title:'Confirm Update',
                    message: '',
                    functionExist:true,
                    functionData: editIncident
                })
            }
        }
        

       
       
// ==  HOOK useEffect ======================================
    useEffect(() => {    
        const data = async() =>{
            try {
                const response = await axios.get('http://getdata.local/api/incident',{
                    params: { db_name: user.db_name},
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                if(response.status==200){
                    setIncidentList(response.data.content)
                }
            } catch (error) {
                console.error('Error listing incidents:', error);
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
                                <select className="editRegion-slt" onChange={(event) => handleObjEdit(event)}>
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
                                    value={objEdit.name}
                                    disabled
                                />
                            </p>
                            <p>
                                <label>DESCRIPTION</label><br />
                                <input type="text" className="full-form-input-description" 
                                    name='description' 
                                    onChange={(event) => handleIncident(event)} 
                                    value={objEdit.description}
                                />
                            </p>
                            <p>
                                <label>CATEGORY</label><br />
                                <input type="text" 
                                    name='category' 
                                    onChange={(event) => handleIncident(event)} 
                                    value={objEdit.category}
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
                    <button type='button' className="btn-nav-active">EDIT</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteIncident')}>DELETE</button>
                    <br /><hr /><br />
                    <button className="tool-btn-save" onClick={() => handleConfirm()}>CONFIRM</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div> 
        </>       
    )
}

