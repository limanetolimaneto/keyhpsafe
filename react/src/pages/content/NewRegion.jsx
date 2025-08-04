import React, { useEffect, useState } from "react";
import { useContent } from "../../context/ContentContext"
import { useAuth } from "../../context/AuthContext";
import { unlock } from '../../utils/unlockUtils';
import axios from "axios";

export default function NewRegion(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();

// == OBJETOS =======================================
    // == OBJETO PARA ENVIO DE USUARIO NATIVO ==
        const [native, setNative] = useState([]);
    // == OBJETO PARA LISTAGEM DE USUARIOS NATIVOS ==
        const [nativeList, setNativeList] = useState([]);
    // == OBJETO PARA ENVIO DE USUARIO CONVIDADO ==
        const [visitor, setVisitor] = useState([]);
    // == OBJETO PARA 0 ENVIO DA NOVA REGIAO ==
        const [region, setRegion] = useState({
                user_id: user.id,                       // logged user / table creater
                name: '',             
                description: '',
                active: '',
                latitude: '',
                longitude: '',
                zones: '',
        });

// == FUNCOES ======================================
    // == ATUALIZA OBJETO region ==
        const handleRegion = (event) => {
            const{name, value} = event.target 
            setRegion((data) => ({ 
                ...data,
                [name] : value
            }))
        }
    // == ATUALIZA OBJETO native ==
        const handleNative = (event) => {
            const{value, checked} = event.target 
            setNative((data) => {
                    if (checked){
                        if(!data.includes(value)){
                            return [...data, value];
                        }
                        return data;
                    }else{
                        return data.filter((item) => item !== value);
                    }
                    
                }
            )    
        }
    // == ENVIA A REQUISICAO POST AO BACKEND ==
        const saveRegion = async() => {
            try {
            const fullObject = new FormData();
            fullObject.append('native', JSON.stringify(native))
            fullObject.append('region',JSON.stringify(region))
            // == >>> Codigo a ser implementado na insercao de usuario visitante <<< ==
                // fullObject.append('visitor',visitor)
                const response = await axios.post('http://getdata.local/api/region', fullObject, {
                                params: { db_name: user.db_name},
                                headers: {  "Content-Type": "application/json",
                                            "Authorization": `Bearer ${token}`
                                        }})
                                console.log(response.data)
                                if(response.status==200){
                                    setUser(response.data.user)
                                    setNotification({
                                        frame:true,
                                        title:response.data.message,
                                        message: <p dangerouslySetInnerHTML={{ __html: response.data.content }}></p>
                                    })
                                }
            } catch (error) {
                setNotification({
                    frame:true,
                    title: (error.response)? error.response.data.message : 'Unknown error', 
                    message: (error.response)? error.response.data.content : error.message
                })
            }
        }
    // == VALIDACAE DE INPUTS E ENVIO DA REQUISICAO AXIOS POST
        const handleSave = () => {
            if(isNaN(region.longitude) && !isFinite(region.longitude)){
                setNotification({
                    frame:true,
                    title:'Error validating longitude field',
                    message:'The longitude field is invalid.' 
                })
            }else if(isNaN(region.latitude) && !isFinite(region.latitude)){
                setNotification({
                    frame:true,
                    title:'Error validating latitude field',
                    message:'The latitude field is invalid.' 
                })
            }else if(region.name=='' && region.description!==''){
                setNotification({
                    frame:true,
                    title:'Error validating name field',
                    message:'The name field is required.' 
                })
            }else if(region.description=='' && region.name!==''){
                setNotification({
                    frame:true,
                    title:'Error validating description field',
                    message:'The description field is required.' 
                })
            }else if(region.description=='' && region.name==''){
                setNotification({
                    frame:true,
                    title:'Error validating name and description fields',
                    message:'The name and description fields are required.' 
                })
            }else{
                setNotification({
                    frame:true,
                    title:'Attention Required',
                    message: 'The new region will, by default, receive the systems standard categories and incidents.',
                    functionExist:true,
                    functionData: saveRegion
                })
            }
        }

// ==  HOOK useEffect ======================================
    // EXECUTADO APENAS SE O USUARIO LOGADO POSSUI PERMISSAO = users list = true 
    // CARREGA OS EMAILS DOS USUARIOS NATIVOS NO OBJETO nativeList ==
        // >>> verificacao unlock a ser implementada <<<
        useEffect( () => {
            const data = async() => {
                try {
                    const response = await axios.get('http://getdata.local/api/user',{
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }})
                        if(response.status==200){
                            setNativeList(response.data.content.filter((item)=>item.level_id!==1))
                        }
                } catch (error) {
                    console.error(error.message)
                }
            };
            data();
        },[])
    return(
        <>
            <h4>NEW REGION</h4>
            <div className="full-form">
                <div className="full-form-left">
                    
                    {/* == EXIBE DADOS DO OBJETO region =>  name, description, latitude, longitude =========================*/}
                        <div className="full-form-left-container">
                            <h5>DESCRIPTION</h5>
                            <div className="region-new-cols">
                                <p>
                                    <label>NAME</label><br />
                                    <input type="text" 
                                        name='name' 
                                        onChange={(event) => handleRegion(event)} 
                                        value={region.name}
                                    />
                                </p>
                                <p>
                                    <label>DESCRIPTION</label><br />
                                    <input className="full-form-input-description" type="text" 
                                        name='description'
                                        onChange={(event) => handleRegion(event)} 
                                        value={region.description}
                                    />
                                </p>
                                <p>
                                    <label>LATITUDE</label><br />
                                    <input className='full-form-input-coordinates' type="text" 
                                        name='latitude'
                                        onChange={(event) => handleRegion(event)} 
                                        value={region.latitude}
                                    />
                                </p>
                                <p>
                                    <label>LONGITUDE</label><br />
                                    <input className='full-form-input-coordinates' type="text" 
                                        name='longitude'
                                        onChange={(event) => handleRegion(event)} 
                                        value={region.longitude}
                                    />
                                </p>
                            </div>
                        </div>
                    {/* == EXIBE DADOS DO OBJETO nativeList / native =>  email =================================================*/}
                        <div className="full-form-left-container">
                            <h5>ADD NATIVE USER</h5>
                            <div className="region-new-native-user-cols">
                                {nativeList.map((item)=>(
                                    <p key={item.id} style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                        <input type="checkbox"
                                            value = {item.email}
                                            onChange={(event)=>handleNative(event)}
                                        />&nbsp;&nbsp;
                                        <label>
                                            <b>Name: {item.name}</b> - <b>Level:</b> {item.level.name} <br/>
                                            <b>Email:</b> {item.email} <br/>
                                            
                                        </label>
                                    </p>
                                ))}
                            </div>
                        </div>
                   
                </div>
                <div className="full-form-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listRegion')}>LIST</button>
                    {unlock(user, 'regions', 'create') && 
                        <button type='button' className="btn-nav-active">ADD NEW</button>
                    }
                    {unlock(user, 'regions', 'edit') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editRegion')}>EDIT</button>
                    }
                    {unlock(user, 'regions', 'delete') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteRegion')}>DELETE</button>
                    }
                    {unlock(user, 'regions', 'list_zones') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('zones')}>ZONES</button>
                    }   
                    <br /><hr /><br />
                    {unlock(user, 'regions', 'create') && 
                        <button className="tool-btn-save" onClick={() => handleSave()}>SAVE</button>
                    }
                        <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>

                </div>                      
            </div> 
        </>       
    )
}

