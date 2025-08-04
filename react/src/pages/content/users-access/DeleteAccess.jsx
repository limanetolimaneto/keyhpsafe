import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";


export default function DeleteAccess(){
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
    const [levels, setLevels] = useState([]);
    const [levelDel, setLevelDel] = useState({
        id:'',
        name:'',
        description:'',

    })
    const handleChange = (event) => {
        const idOption = event.target.value;
        if(idOption>0 && idOption < 5){
            setNotification({
                frame:true,
                title:'You can\'t delete a default level!',
                message: 'ADMIN - COORDINATOR - REPORTER - VIEWER'
            })
            setLevelDel({id:'',name:'',description:'',})
            return;
        }
        const selectedOption = event.target.options[event.target.selectedIndex];
        setLevelDel({
            id: Number(selectedOption.getAttribute('value')),
            name: selectedOption.getAttribute('name'),
            description: selectedOption.getAttribute('description'),
        })    
    }
    const HandleDelete = async () => {
        if(levelDel.id == Number(0)){
            setNotification({
                frame:true,
                title:'Invalid access level details',
                message: 'Please, select a valid access level'
            })
            setLevelDel({id:'',name:'',description:'',})
            return;
        }else if(levelDel.id > 0 && levelDel.id < 5){
            setNotification({
                frame:true,
                title:'You can\'t delete a default level!',
                message: 'ADMIN - COORDINATOR - REPORTER - VIEWER'
            })
            setLevelDel({id:'',name:'',description:'',})
            return;
        }else{
            try{
                const response = await axios.delete(`http://getdata.local/api/level/${levelDel.id}`, {
                    params: { db_name: user.db_name, userId:user.id },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    if(response.status==200){
                        setUser(response.data.user)
                        setLevels(response.data.content[1])
                        setNotification({
                            frame:true,
                            title:'Access level deleted successfully',
                            message:`The access level ${response.data.content[0]} was deleted`,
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
                const response = await axios.get("http://getdata.local/api/level",{
                    params: { db_name: user.db_name },
                    headers:{  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                    }
                })
                // console.log(response.data.content)
                setLevels(response.data.content)
           } catch (error) {
                console.error("Error requiring levels",error)
           }
        };
        data();
    }, []);
    return(
        <>
            <h4>DELETE ACCESS LEVEL</h4>
            <div className="new-grid">            
                <div className="new-left">
                   <div className="deleteAccessArea">
                        <h5>ACCESS LEVEL DETAILS</h5>
                        <p>
                            <select name="" id="" className="delete-access-slt" onChange={(event)=> handleChange(event)}>
                                <option value='' name='' description='' >Choose an access level</option>
                                {levels.map((item)=>(
                                    <option key={item.id} 
                                            value={item.id}
                                            name={item.name}
                                            description={item.description}
                                        >
                                        {item.name}
                                    </option>
                                ))}
                                
                            </select>
                            <label htmlFor="">ID: <input type="text"  value={levelDel.id} className="ipt-id" disabled/></label>
                            <label htmlFor="">NAME: <input type="text" value={levelDel.name} disabled/></label>
                            <label htmlFor="">DESCRIPTION: <input type="text" value={levelDel.description} style={{width:'360px'}} disabled/></label>
                        </p>
                   </div>
                </div>
                
                <div className="new-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('accessLevel')}>LIST/EDIT</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newAccessLevel')}>ADD NEW</button>
                    <button type='button' className="btn-nav-active" >DELETE</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('userAccess')}>USER ACCESS</button>
                    <br /><hr /><br />
                    <button className="tool-btn-save" onClick={() => HandleDelete()}>CONFIRM</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div>       
        </>          
    )
}