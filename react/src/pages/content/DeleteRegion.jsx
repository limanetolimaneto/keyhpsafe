import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { unlock } from '../../utils/unlockUtils';

export default function DeleteRegion(){
// == REACT HOOKS =================================== 
    const{setUser, user, token}=useAuth();
    const {setPop, setMenu,setNotification} = useContent();

// == OBJETOS =======================================
    // == OBJETO PARA O ENVIO DA REGIAO A SER DELETADA ==
        const [objDelete, setObjDelete] = useState({
            id:'',
            name:'',
        }) 
    // == OBJETO PARA LISTAGEM DE REGIOES ==
        const [regionList, setRegionList] = useState([])

// == FUNCOES ======================================
    // == ATUALIZA OS INPUTS COM A REGIAO DA OPCAO ESCOLHIDA NO SELECT ==
        const handleObjDelete = (event) =>{
            const selectedOption = event.target.options[event.target.selectedIndex];
            setObjDelete({
                id: selectedOption.getAttribute('value'),
                name: selectedOption.getAttribute('name'),
            })    
        }
    // == ENVIAR A REQUISICAO delete COM A REGIAO A SER DELETETADA ==
        const deleteRegion = async() => {
            try {
                const id = objDelete.id
                const response = await axios.delete(`http://getdata.local/api/region/${id}`, {
                                    params: { db_name: user.db_name},
                                    headers: {
                                        Authorization: `Bearer ${token}` // se precisar autenticar
                                    }
                                })
                console.log(response.data)
                if(response.status==200){
                    setRegionList(response.data.user.additional_regions)
                    setUser(response.data.user)
                    setNotification({
                        frame:true,
                        title:'Region Deleted Successfully',
                        message: <p dangerouslySetInnerHTML={{ __html: response.data.content }}></p>
                    })
                } 
            } catch (error) {
                if (error.response) {
                    setNotification({
                        frame:true,
                        title: (error.response)? error.response.data.message : 'Unknown error', 
                        message: (error.response)? error.response.data.content : error.message
                    })
                }
            }
        }
    // == EXIBE O ALERTA ANTES ENVIAR A REQUISICAO delete ==
        const handleDel = () => {
            if(objDelete.id==1){
                setNotification({
                    frame:true,
                    title:'Attention Required',
                    message: 'You cannot delete the main region',
                })
            }else if(objDelete.id==user.default_region){
                setNotification({
                    frame:true,
                    title:'Attention Required',
                    message: 'You cannot delete the default region',
                })
            }else{
                setNotification({
                    frame:true,
                    title:'Attention Required',
                    message: 'Are you sure? This will permanently delete the record from the system.',
                    functionExist:true,
                    functionData: deleteRegion
                })
            }
            
        }
    
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
// ==  HOOK useEffect ======================================
    useEffect(() => {   
        setRegionList(user.additional_regions)
        setObjDelete({
            id: user.additional_regions[0].id,
            name: user.additional_regions[0].name
        }) 
    },[])

    return(
        <>
            <h4>DELETE REGION</h4>
            <div className="full-form">        
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="region-del-cols">
                            <p>
                                <select onChange={(event) => handleObjDelete(event)}>
                                    {
                                        regionList.map((item)=>(
                                            <option 
                                                key={item.id} 
                                                value={item.id}
                                                name={item.name}
                                            >{item.name}</option>
                                        ))
                                    }
                                </select>
                            </p>
                            <p>
                                <label>ID</label><br />
                                <input type="text" className="ipt-id"
                                    name='id'
                                    value={objDelete.id} 
                                    disabled
                                />
                            </p>
                            <p>
                                <label>NAME</label><br />
                                <input className="full-form-input-description" type="text" 
                                    name='name' 
                                    value={objDelete.name}
                                    disabled
                                />
                            </p>
                        </div>
                    </div>
                </div>
                <div className="full-form-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listRegion')}>LIST</button>
                    {unlock(user, 'regions', 'create') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newRegion')}>ADD NEW</button>
                    }
                    {unlock(user, 'regions', 'edit') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editRegion')}>EDIT</button>
                    }
                    {unlock(user, 'regions', 'delete') && 
                        <button type='button' className="btn-nav-active" >DELETE</button>
                    }
                    {unlock(user, 'regions', 'list_zones') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('zones')}>ZONES</button>
                    }
                    <br /><hr /><br />
                    {unlock(user, 'regions', 'delete') && 
                        <button className="tool-btn-save" onClick={() => handleDel()}>CONFIRM</button>
                    }
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div>
        </>          
    )
}