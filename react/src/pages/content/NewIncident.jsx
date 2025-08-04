import { useContent } from "../../context/ContentContext"
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

export default function NewIncident(){
// == REACT HOOKS =================================== 
    const{usetUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();

// == OBJETOS =======================================
    // == OBJETO USADO PARA LISTAGEM DE CATEGORIAS NO SELECT ==
        const [categoryList, setCategoryList] = useState([])
    // == OBJETO USADO PARA O ENVIO DO NOVO INCIDENT ==  
        const[incident, setIncident] = useState({
            user_id:user.id,
            name:'',
            description:'',
            category:0
        });
// == FUNCOES ======================================
    // == ATUALIZA OBJETO incident ==
        const handleIncident = (event) =>{
            const{name, value} = event.target
            setIncident((data)=>(
                {...data, [name]:value}
            ))
        }
    // == ENVIA A REQUISICAO POST == 
        const saveIncident = async() => {
            try{
                const response = await axios.post('http://getdata.local/api/incident', incident, {
                    params: { db_name: user.db_name },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    // console.log(response.data)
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
    // == EXIBE O ALERTA E CHAMA A FUNCAO saveIncident== 
        const handleSave = async () => {
            if(incident.name==''){
                setNotification({
                    frame:true,
                    title:'Error validating name field',
                    message:'The name field is required.' 
                })
            }else if(incident.category==0){
                setNotification({
                    frame:true,
                    title:'Error category option',
                    message:'The category option is required.' 
                })
            }else{
                setNotification({
                    frame:true,
                    title:'Attention Required',
                    message: `The new incident be visible only in the regions where the choosen category is related`,
                    functionExist:true,
                    functionData: saveIncident
                })
            };
        }

// ==  HOOK useEffect ======================================
    useEffect(() => {
        const data = async() =>{
            try {
                const response = await axios.get('http://getdata.local/api/category',{
                    params: { db_name: user.db_name },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                setCategoryList(response.data.content)
            } catch (error) {
                console.error('Error listing incidents:', error);
            }
        };
        data();
    },[]);
    return(
        <>
            <h4>NEW INCIDENT</h4>
            <div className="full-form">
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="category-new-cols">
                            <p>
                                <select name="category" onChange={(event) => handleIncident(event)}>
                                        <option value={Number(0)}> CHOOSE A CATEGORY </option>
                                    {
                                        categoryList.map((item)=>(
                                            <option key={item.id} 
                                                value={item.id}
                                            > {item.name} </option>
                                        ))
                                    }
                                </select>
                            </p>
                            <p>
                                <label >Description</label><br />
                                <input type="text"
                                    name='name'
                                    onChange={(event) => handleIncident(event)}
                                    value={incident.name}
                                />
                            </p>
                            <p>
                                <label>Description</label><br />
                                <input type="text" className="full-form-input-description"
                                    name='description'
                                    onChange={(event) => handleIncident(event)}
                                    value={incident.description}
                                />
                            </p>
                        </div>
                    </div>
                </div>
                <div className="full-form-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listIncident')}>LIST</button>
                    <button type='button' className="btn-nav-active" >ADD NEW</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editIncident')}>EDIT</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteIncident')}>DELETE</button>
                    <br /><hr /><br />


                    <button className="tool-btn-save" onClick={() => handleSave()}>SAVE</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div> 
        </>       
    )
}