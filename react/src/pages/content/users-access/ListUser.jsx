import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";
import { unlock } from "../../../utils/unlockUtils";

export default function ListUser(){
    // == React 
        const{setUser, user, token} = useAuth();
        const {setMenu, setPop, setNotification} = useContent();

    // ========================================================== // 
        const [allUsers, setAllUsers] = useState([]); 
        const [carregando, setCarregando] = useState(true);
        const [levels, setLevels] = useState([]);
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


        // == Handle checkbox input event to update de region state accordingly
            const handleRegionChange = (event, userIndex) => {
                const { value, checked } = event.target;
                const regionId = parseInt(value); // converte para número
                setAllUsers((prevUsers) =>
                    prevUsers.map((user, index) => {
                        if (user.id !== userIndex) return user;
                        let updatedRegions;
                        if (checked) {
                            updatedRegions = [...user.regions_ids, regionId];
                        } else {
                            updatedRegions = user.regions_ids.filter((id) => id !== regionId);
                        }
                        return {
                            ...user,
                            regions_ids: updatedRegions,
                        };
                    })
                );
            };

    // ========================================================== //    
    // == PUT Request =========================================== //
        const handleSaveUser = async () => {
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
                // console.log(response1.data.content)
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
            <h4>LIST USERS</h4>
            <div className="list-grid">
                {unlock(user, 'users','list') &&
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
                                                                        <b>Access Levels :</b>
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
                                                                <tr>
                                                                    <td className="container">
                                                                        <b>Regions :</b>
                                                                        {user.additional_regions.map((lin) => (
                                                                            // <> 
                                                                                <label
                                                                                    key={lin.id}
                                                                                    style={{padding: "0px 4px"}}
                                                                                >
                                                                                    <input 
                                                                                        type="checkbox"
                                                                                        value={lin.id}
                                                                                        checked={val.regions_ids.includes(lin.id)}
                                                                                        onChange={(event)=>handleRegionChange(event,val.id)}
                                                                                    />{lin.name}
                                                                                </label>
                                                                            // </>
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
                        <br />
                        <div className="info-text">
                            You can update the user's access level and manage their regional permissions by selecting or deselecting the checkboxes above.
                        </div>
                    </div>
                }

                {!unlock(user, 'users','list') &&
                    <div className="info-text unlocked">
                        YOUR CURRENT ACCESS LEVEL DOES NOT INCLUDE THIS FEATURE
                    </div>
                }

                {unlock(user,'users','list') &&
                    <div className="list-right">
                        <br />
                        <button type='button' className="btn-nav-active">LIST/EDIT</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newUser')}>ADD NEW</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteUser')}>DELETE</button>
                        <br /><hr /><br />
                        <button className="tool-btn-save" onClick={() => handleSaveUser()}>CONFIRM</button>
                        <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                    </div>
                }
            </div>       
        </>          
    )
}