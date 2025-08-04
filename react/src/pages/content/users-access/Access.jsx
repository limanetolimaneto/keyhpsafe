import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";
import { unlock } from "../../../utils/unlockUtils";

export default function Access(){
    const{setUser, user, token} = useAuth();
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
    const [showAccess, setshowAccess] = useState(0);
    const handleShowAccess = (id) => {
        if(showAccess==id){
            setshowAccess(0)    
        }else{
            setshowAccess(id)
        }
    } 
    const [levels, setLevels] = useState([]);
    const {setMenu, setPop, setNotification} = useContent();
    const jsonAccess = (value) =>{
        const resp = JSON.parse(value)
        return resp
    } 
    const handlePermissions = (event, indice) => {
        let{name,value, checked} = event.target 
        let objectAccess = ''
        setLevels((data) =>
            data.map((item, index) => {
                
                if(index === indice){
                    let acesso = jsonAccess(item.access)
                    objectAccess = Object.entries(acesso).map((nomeChave, valorChave)=>{
                                            if(nomeChave[0]===name){
                                                nomeChave[1].permissions[value] = checked
                                                return nomeChave
                                            }else{
                                                return nomeChave
                                            }
                                        })
                        const objJson = objectAccess.reduce((acc, [chave, valor]) => {
                            acc[chave] = valor;
                            return acc;
                            }, {});
                        const objStr =  JSON.stringify(objJson)
                    return{
                        ...item,
                        access: objStr
                        }
                        
                }else{
                    return{
                        ...item,
                    }
                    
                }
            
            }
                
            )
        );
       
    }
    const handleSaveAccess = async () => {
        if(showAccess===0){
            setNotification({
                frame:true,
                title:'You cannot edit more than one level in the same request',
                message: 'Keep the tab of the level you want to edit active until you save the changes'
            })
        }else{
            try{
                const levelData = levels.filter((item) => item.id === showAccess);
                const response = await axios.put(`http://getdata.local/api/level/${showAccess}`, levelData[0], {
                    params: { db_name: user.db_name },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    console.log(response.data)
                    if(response.status==200){
                        setUser(response.data.user)
                        setLevels(response.data.content[1])
                        setNotification({
                            frame:true,
                            title:'Access level updated successfully',
                            message:`The Level ${response.data.content[0]} was updated`
                        })
                    }
            } catch (error) {
                // setNotification({
                //     frame:true,
                //     title:'Error updating access level!',
                // })
            }
        }
    }
    useEffect(() => {
        const data = async() =>{
            try {
                const response = await axios.get('http://getdata.local/api/level',{
                    params: { db_name: user.db_name },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                // console.log(response.data.content)
                setLevels(response.data.content)
            } catch (error) {
                console.error('Erro ao buscar users:', error);
            }
        };
        data();
    }, []);
    
    return(
        <>
            <h4>ACCESS LEVEL</h4>
            <div className="list-grid">   

                {unlock(user, 'access','list') &&
                    <div className="list-left">
                        <table className="accessTable">
                            <thead>
                                <tr>
                                    <th>ID</th><th>ACCESS</th><th>DESCRIPTION</th><th></th>
                                </tr>
                            </thead>
                        </table>
                        <div className="div-levels-scroll">
                            <table className="accessTable">
                                <tbody>
                                    {levels.map((val, indice)=>(
                                        <React.Fragment key={val.id}>
                                                {(indice===0) && 
                                                    <tr className="mainRow">
                                                        <td style={{fontWeight: "bold",backgroundColor:"rgb(43, 92, 46)"}}>{val.id}</td>
                                                        <td style={{fontWeight: "bold",backgroundColor:"rgb(43, 92, 46)"}}>{val.name}</td>
                                                        <td style={{fontWeight: "bold",backgroundColor:"rgb(43, 92, 46)"}}>{val.description}</td>
                                                        <td style={{fontWeight: "bold",backgroundColor:"rgb(43, 92, 46)"}}></td>
                                                        <td style={{fontWeight: "bold",backgroundColor:"rgb(43, 92, 46)"}}></td>
                                                    </tr>
                                                }
                                                {(indice>0) && 
                                                    <tr className="mainRow">
                                                        <td>{val.id}</td>
                                                        <td>{val.name}</td>
                                                        <td>{val.description}</td>
                                                        <td></td>
                                                        <td onClick={()=>handleShowAccess(val.id)}>EDIT</td>
                                                    </tr>
                                                }
                                                
                                            
                                            {(showAccess === val.id) && (
                                                <React.Fragment key={val.id}>
                                                    <tr>
                                                        <td colSpan="5" >
                                                            <table className="rowDetails">
                                                                <tbody>
                                                                    {Object.entries(jsonAccess(val.access)).map(([key, value])=>(
                                                                        <React.Fragment key={key}>
                                                                            <tr className="title">
                                                                                <td><b>{key}</b></td>    
                                                                            </tr>
                                                                            <tr>
                                                                                <td className="container">
                                                                                    {Object.entries(value.permissions).map(([chave,valor])=>(
                                                                                        <label key={chave}><input type="checkbox" name={key} value={chave} checked={valor} onChange={(event)=>handlePermissions(event,indice)}/>{chave}</label> 
                                                                                    ))}
                                                                                </td>
                                                                            </tr>
                                                                        </React.Fragment>
                                                                    ))
                                                                    }
                                                                
                                                                </tbody>
                                                                
                                                            </table>
                                                        </td>
                                                    </tr>
                                                </React.Fragment>        
                                                )
                                            }
                                        </React.Fragment>
                                    ))
                                    } 
                                        
                                        
                                    
                                </tbody>
                            </table>
                        </div>
                    </div>
                }
                {!unlock(user, 'access','list') &&
                    <div className="info-text unlocked">
                        YOUR CURRENT ACCESS LEVEL DOES NOT INCLUDE THIS FEATURE
                    </div>
                }
                {unlock(user, 'access','list') &&
                    <div className="list-right">
                        <br />
                        <button type='button' className="btn-nav-active">LIST/EDIT</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newAccessLevel')}>ADD NEW</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteAccess')}>DELETE</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('userAccess')}>USER ACCESS</button>
                        <br /><hr /><br />
                        <button className="tool-btn-save" onClick={() => handleSaveAccess()}>CONFIRM</button>
                        <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                    </div>
                }
            </div>       
        </>          
    )
}