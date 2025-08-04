import { useState, useEffect } from "react";
import { useContent } from "../../../context/ContentContext"
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";

export default function NewEntityType(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();

// == OBJETOS =======================================
    // == OBJETO TIPOS DE ENTIDADES A SER ENVIADO NA REQUISICAO POST ==
        const [type, setType] = useState({
            name:'',
            description:'',
            notes:'',
            classification:'INDIVIDUAL',
        })
    // == OBJETO PARA ... ==

// == FUNCOES ======================================
    // == ATUALIZA OBJETO TYPE ==
        const handleType = (event) => {
            const{name,value} = event.target
            setType((data)=>({
                ...data,
                [name]:value
            }))
        }

    // == ENVIA A REQUISICAO post ==
        const saveType = async() => {
            try{
                const response = await axios.post('http://getdata.local/api/entity-type', type, {
                    params: { db_name: user.db_name },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    console.log(response.data)
                    if(response.status==200){
                        setNotification({
                            frame:true,
                            title:response.data.message,
                            message:response.data.content
                        })
                    }
            } catch (error) {
                    if(error.response.data.message){
                        setNotification({
                            frame:true,
                            title:error.response.data.message,
                            message:error.response.data.content
                        })
                    }else{
                        console.error('Error saving Incident:', error);
                    }
            }
        }
    
    // == EXIBE ALERTA E CHAMA A FUNCAO saveType ==
        const handleConfirm = () => {
            if(type.name==''){
                setNotification({
                    frame:true,
                    title:'Error validating name field',
                    message:'The name field is required.' 
                })
            }else{
                setNotification({
                    frame:true,
                    title:'Confirm New Type',
                    message: ``,
                    functionExist:true,
                    functionData: saveType
                })
            };
    }

   
    return(
        <>
            <h4>NEW ENTITY TYPE</h4>
            <div className="full-form">
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="entity-type-new-cols">
                            <p>
                                <select  name='classification' onChange={(event) => handleType(event)}>
                                        <option
                                            name='classification'
                                            value='INDIVIDUAL'
                                            >
                                            INDIVIDUAL
                                        </option>
                                        <option
                                            name='classification'
                                            value='ASSOSSIATION'>
                                            ASSOSSIATION
                                        </option>
                                </select>
                            </p>
                            <p>
                                <label>NAME</label><br />
                                <input type="text" 
                                    name='name' 
                                    value={type.name}
                                    onChange={(event) => handleType(event)} 
                                />
                            </p>
                            <p>
                                <label>DESCRIPTION</label><br />
                                <input type="text" 
                                    name='description' 
                                    value={type.description}
                                    onChange={(event) => handleType(event)} 
                                />
                            </p>
                            <p>
                                <label>NOTES</label><br />
                                <input type="text" 
                                    name='notes' 
                                    value={type.notes}
                                    onChange={(event) => handleType(event)} 
                                />
                            </p>
                            
                        </div> 
                        
                    </div>
                    
                </div>

            <div className="full-form-right">
                <br />
                <button type='button' className="btn-nav-inactive"  onClick={() => setMenu('entityType')}>LIST /EDIT</button>
                <button type='button' className="btn-nav-active">ADD NEW</button>
                <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteEntityType')}>DELETE</button>
                <br/><hr/><br/>
                <button className="tool-btn-save"  onClick={() => handleConfirm()}>CONFIRM</button>
                <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
            </div>
        </div> 
    </>     
    )
}