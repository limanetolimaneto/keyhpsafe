import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";


export default function UserAccess(){
    const{setUser, user, token} = useAuth();
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
    const [allUsers, setAllUsers] = useState([]); 
    const [carregando, setCarregando] = useState(true);
    const [levels, setLevels] = useState([])
    const [showAccess, setshowAccess] = useState(0);
    const handleShowAccess = (id) => {
        if(showAccess==id){
            setshowAccess(0)    
        }else{
            setshowAccess(id)
        }
    } 
    const handleLevel = (event, indice) => {
        let {name,value,checked} = event.target
        setAllUsers((data) => 
            data.map((item, index)=>{
                if(index===indice){
                    return{
                        ...item,
                        level_id: Number(value),
                    }
                }else{
                    return{
                        ...item
                    }
                }
            })
        )
    }
    const HandleSaveUserAccess = async () => {
            if(showAccess===0){
                setNotification({
                    frame:true,
                    title:'You cannot edit more than one user level in the same request',
                    message: 'Keep the tab of the user level you want to edit active until you save the changes'
                })
            }else{
                try{
                    const userObject = allUsers.filter((item)=>item.id===showAccess)
                    const response = await axios.put(`http://getdata.local/api/user/${showAccess}`, userObject[0], {
                        params: { db_name: user.db_name },
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }})
                        if(response.status==200){
                            setUser(response.data.user)
                            setshowAccess(0)    
                            setNotification({
                                frame:true,
                                title:'User access level updated successfully',
                                message:`User = ${response.data.content.name} || New level = ${response.data.content.level.name}`,
                            })
                        }
                } catch (error) {
                    setNotification({
                        frame:true,
                        title:'Error updating user access level!',
                    })
                }
            }
        }
    const {setMenu, setPop, setNotification} = useContent();
    
    useEffect(() => {
        const data = async() =>{
            try {
                const [response1, response2] = await Promise.all([
                    axios.get('http://getdata.local/api/user',{
                        params: { db_name: user.db_name },
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }}),
                    axios.get('http://getdata.local/api/level',{
                        params: { db_name: user.db_name },
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }}),
                ]);
                setAllUsers(response1.data.content)
                setUser(response1.data.user)
                setLevels(response2.data.content)
            } catch (error) {
                console.error('Erro ao carregar dados:', error);
            } finally {
                setCarregando(false);
            }
        };
        data();
    }, []);
    if (carregando) return <p>Carregando...</p>;
    return(
        <>
            <h4>USER ACCESS</h4>
            <div className="list-grid">            
                <div className="list-left">
                    <table className="accessTable">
                        <thead>
                            <tr>
                                <th>ID</th><th>USER NAME</th><th>USER EMAIL</th><th>LEVEL</th><th></th>
                            </tr>
                        </thead>
                    </table>
                    <div className="div-levels-scroll">
                        <table className="accessTable">
                            <tbody>
                               {allUsers.map((val, indice)=>(
                                <React.Fragment key={indice}>
                                    {(indice===0) && 
                                        <tr className="mainRow">
                                            <td style={{fontWeight: "bold",backgroundColor:"rgb(43, 92, 46)"}}>{val.id}</td>
                                            <td style={{fontWeight: "bold",backgroundColor:"rgb(43, 92, 46)"}}>{val.name}</td>
                                            <td style={{fontWeight: "bold",backgroundColor:"rgb(43, 92, 46)"}}>{val.email}</td>
                                            <td style={{fontWeight: "bold",backgroundColor:"rgb(43, 92, 46)"}}>ADMIN</td>
                                            <td style={{fontWeight: "bold",backgroundColor:"rgb(43, 92, 46)"}}></td>
                                        </tr>
                                    }
                                    {(indice>0) && 
                                            <tr className="mainRow">
                                                <td>{val.id}</td>
                                                <td>{val.name}</td>
                                                <td>{val.email}</td>
                                                <td>{val.level.name}</td>
                                                <td onClick={()=>handleShowAccess(val.id)}>EDIT</td>
                                            </tr>
                                    }
                                    {(showAccess === val.id) && (
                                        <React.Fragment key={val.id}>
                                            <tr>
                                                <td colSpan="5" >
                                                    <table className="rowDetails">
                                                        <tbody>
                                                            <tr>
                                                                <td className="container">
                                                                    {levels.map((item)=>(
                                                                        <label key={item.id} style={{padding: "0px 4px"}}>
                                                                            <input type="radio" 
                                                                                name={val.id} 
                                                                                value={item.id} 
                                                                                checked={(val.level_id===item.id)? true: false } 
                                                                                onChange={(event)=>handleLevel(event,indice)}
                                                                            />{item.name}
                                                                        </label> 
                                                                    ))}                                                                                                                                         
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
                               ))

                               }
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div className="list-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('accessLevel')}>LIST/EDIT</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newAccessLevel')}>ADD NEW</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteAccess')}>DELETE</button>
                    <button type='button' className="btn-nav-active">USER ACCESS</button>
                    <br /><hr /><br />
                    <button className="tool-btn-save" onClick={() => HandleSaveUserAccess()}>CONFIRM</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div>       
        </>          
    )
}