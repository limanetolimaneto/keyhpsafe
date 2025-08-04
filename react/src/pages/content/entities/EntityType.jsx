import { useState, useEffect } from "react";
import { useContent } from "../../../context/ContentContext"
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";
import React from 'react';
import { unlock } from "../../../utils/unlockUtils";

export default function EntityType(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();

// == OBJETOS =======================================
    // == OBJETO PARA LISTAGEM DE ENTIDADES E REGIOES ==
        const [typeList, setTypeList] = useState([])
        const [regionList, setRegionList] = useState([])

    // == ESTADO USADO PARA EXIBIR/ESCONDER LINHA COM INFORMACOES EXTRAS ==
        const [showAccess, setshowAccess] = useState(0);

    // == OBJETO PARA ENVIAR NOVOS VALORES DE TYPO DE ENTIDADES NA REQUISICAO PUT ==
        const [objEdit, setObjEdit] = useState({
            id:0,
            name:'',
            description:'',
            classification:'',
            notes:'',
            regions:[],
            links:[]
        })
    
// == FUNCOES ======================================
    // == ATUALIZA ESTADO DE showAccess ==
        const handleShowAccess = (id) => {
            if(showAccess==id){
                setshowAccess(0)    
            }else{
                setshowAccess(id)
            }
        } 

    // == ATUALIZA O OBJETO objEdit... ==
        const handleSelect = (event) => {
            const linkRegion = (regionIn) => {
                const regionInId = regionIn.map((item) => item.id)
                return regionList.filter(item => !regionInId.includes(item.id))
            } 
            const option = event.target.options[event.target.selectedIndex];
            const id = option.getAttribute('value')
            if(id==0){
                setObjEdit({
                    id:0,
                    name:'',
                    description:'',
                    classification:'',
                    notes:'',
                    regions:[],
                    links:[]
                })
            }else{
                setObjEdit({
                    id: option.getAttribute('value'),
                    name: option.getAttribute('name'),
                    description: option.getAttribute('description') || '',
                    classification: option.getAttribute('classification'),
                    notes : option.getAttribute('notes') || '',
                    regions: JSON.parse(option.getAttribute('regions')),
                    links:linkRegion(JSON.parse(option.getAttribute('regions')))
                })   
            }
        }
    // == ATUALIZA O objEdit COM OS NOVOS VALORES DOS INPUTS ==
        const handleEdit = (event) => {
            const { name, value } = event.target
            setObjEdit((data) => ({
                ...data,
                [name]:value                
            }))
        }
    // == ATUALIZA AS REGIOES objEdit.regions e objEdit.links PELO EVENT DOS INPUTS ==
        const handleRegion = (event) => {
            if(!event.target.checked){
                const linksAdd = objEdit.links.filter(val => val.id); 
                linksAdd.push(objEdit.regions.filter(item => item.id == Number(event.target.value))[0])
                setObjEdit((data)=>({
                    ...data,
                    links: linksAdd,
                    regions: data.regions.filter(item => item.id !== Number(event.target.value)),
                    
                }))
            }else{
                const regionsAdd = objEdit.regions.filter(val => val.id); 
                regionsAdd.push(objEdit.links.filter(item => item.id == Number(event.target.value))[0])
                setObjEdit((data)=>({
                    ...data,
                    regions: regionsAdd,
                    links: data.links.filter(item => item.id !== Number(event.target.value)),
                    
                }))
            }
        }

    // == FAZ A REQUISICAO PUT ==
        const saveEdit = async() => {
            try {
                const response = await axios.put(`http://getdata.local/api/entity-type/${objEdit.id}`,objEdit,{
                    params: { db_name: user.db_name },
                    headers: {"Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`}
                });
                console.log(response.data)
                if(response.status ==200){
                        setNotification({
                            frame:true,
                            title: response.data.message,
                            message: response.data.content
                        })
                }
            } catch (error) {
                    if(error.response){
                        setNotification({
                            frame:true,
                            title:error.response.data.message,
                            message:error.response.data.content
                        })
                    }else{
                        console.error('Error updating entity type:', error.response.content);
                    }
            }
        }

    // == EXIBE ALERTA E CHAMA AFUNCAO editType ==
        const handleConfirm = () => {
            setNotification({
                frame:true,
                title:'Are you sure you want to update this Case Entity Type?',
                message: 'Confirm Changes to Case Entity Type',
                functionExist:true,
                functionData: saveEdit
            })
        }
    
// ==  HOOK useEffect ======================================
    // == LISTAGEM TIPOS DE ENTIDADES ==
        useEffect(() => {
            const data = async() =>{
                try {
                    const [response1,response2] = await Promise.all([ 
                    axios.get('http://getdata.local/api/entity-type',{
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }}),
                    axios.get('http://getdata.local/api/region',{
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }})
                    ]);
                    if(response1.status==200){
                        setTypeList(response1.data.content)
                    }
                    if(response2.status==200){
                        setRegionList(response2.data.content)
                    }
                } catch (error) {
                    setNotification({
                        frame:true,
                        title: (error.response.data.message)? error.response.data.message : 'Unknown error', 
                        message: (error.response.data.content)? error.response.data.content :error.message 
                    })
                }
            };
            data();
        },[]);
   
    return(
        <>
            <h4>ENTITY TYPE</h4>
            <div className="full-form">
                {unlock(user, 'entities','list') &&
                    <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="entity-area">
                            <div className="entity-area-row1-type">
                                <div>
                                    <label>ENTITY TYPE</label>
                                    <p>
                                        <select  onChange={(event) => handleSelect(event)}>
                                            <option value={Number(0)}>EDIT</option>
                                            {typeList.map((item)=>(
                                                <option 
                                                    key={item.key}
                                                        value = {item.id}
                                                        name = {item.name}
                                                        description = {item.description||''}
                                                        notes = {item.notes||''}
                                                        classification = {item.classification}
                                                        regions={JSON.stringify(item.region_names)}
                                                    >
                                                        NAME:{item.name} 
                                                        
                                                </option>
                                            ))

                                            }
                                        </select>
                                    </p>
                                    <label>CLASSIFICATION</label>
                                    <p>
                                        <select name='classification' value={objEdit.classification}  onChange={(event) => handleEdit(event)}>
                                            <option value = {'individual'}>
                                                INDIVIDUAL 
                                            </option>
                                            <option value = {'assossiation'}>
                                                ASSOSSIATION 
                                            </option>
                                        </select>
                                    </p>
                                </div>
                                <div>
                                    <label>NAME</label>
                                    <p>
                                        <input type='text'
                                            name='name'
                                            value={objEdit.name}
                                            onChange={(event)=>handleEdit(event)}
                                            />
                                    </p>
                               
                                    <label>DESCRIPTION</label>
                                    <p>
                                        <input type='text'
                                            description='description'
                                            value={objEdit.description}
                                            onChange={(event)=>handleEdit(event)}
                                        />
                                    </p>
                                </div>
                                <div className="entity-area-div-regions">
                                    <div>
                                        <label>INCLUDED REGIONS</label>
                                        {objEdit.regions && objEdit.regions.map((item)=>(
                                            <p key={item.id}><input type='checkbox' name='regions' value={item.id} defaultChecked onChange={(event) => handleRegion(event)}/>{item.name}</p>
                                        ))}
                                    </div>
                                    <div>
                                        <label>EXCLUDED REGIONS</label>
                                        {(objEdit.links && objEdit.id!== 0 ) && objEdit.links.map((item)=>(
                                            <p key={item.id}><input type='checkbox' name='links' value={item.id} onChange={(event) => handleRegion(event)}/>{item.name}</p>
                                        ))}
                                    </div>
                                </div>
                                    <div>
                                    <label>NOTES</label><br/>
                                    <p>
                                        <textarea name='notes' value={objEdit.notes} className="entity-textarea-notes" onChange={(event)=>handleEdit(event)}></textarea>
                                    </p>
                                </div>
                            </div>
                          
                        </div> 
                        
                    </div>
                    <div className="full-form-left-container">
                        <h5>ENTITY TYPES</h5>
                            <table className="entityTable">
                                <thead>
                                    <tr>
                                        <th>ID</th><th>NAME</th><th>DESCRIPTION</th><th></th>
                                    </tr>
                                </thead>
                            </table>
                            <div className="full-form-left-container-table-scroll-type">
                                <table className="entityTable">
                                    <tbody>
                                    {typeList.map((item)=>(
                                        <React.Fragment key={item.id}>
                                            <tr>
                                                <td>{item.id}</td>
                                                <td>{item.name}</td>
                                                <td>{item.description}</td>
                                                <td><button onClick={()=>handleShowAccess(item.id)}>{(showAccess==item.id)?'...LESS':'MORE'}</button></td>
                                            </tr>

                                            {(showAccess === item.id) && (
                                                <React.Fragment key={item.id}>
                                                    <tr>
                                                        <td colSpan="4">
                                                            <table className="full-form-left-container-row-details">
                                                                <tbody>
                                                                    <tr>
                                                                        <td>
                                                                            <b>RELATED REGIONS:</b> 
                                                                            {item.region_names.map((val)=>(
                                                                                <label>{val.name}</label>
                                                                            ))}
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td>
                                                                            <b>ASSOCIATION:</b> 
                                                                                <label>{item.classification}</label>
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td>
                                                                            <b>NOTES:</b> 
                                                                                <label>{item.notes}</label>
                                                                        </td>
                                                                    </tr>
                                                                </tbody>
                                                            </table>
                                                        </td>
                                                    </tr>
                                                </React.Fragment>        
                                            )
                                            }
                                        </React.Fragment>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                           
                    </div>
                    </div>
                }
                {!unlock(user, 'entities','list') &&
                    <div className="info-text unlocked">
                        YOUR CURRENT ACCESS LEVEL DOES NOT INCLUDE THIS FEATURE
                    </div>
                }
                {unlock(user, 'entities','list') &&
                    <div className="full-form-right">
                        <br />
                        <button type='button' className="btn-nav-active">LIST /EDIT</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newEntityType')}>ADD NEW</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteEntityType')}>DELETE</button>
                        <br/><hr/><br/>
                        <button className="tool-btn-save"  onClick={() => handleConfirm()}>CONFIRM</button>
                        <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                    </div>
                }
            </div> 
        </>     
    )
}