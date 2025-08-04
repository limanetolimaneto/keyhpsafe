import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";
import { newUserUtil} from "../../../utils/newUserUtil";

export default function MyProfile(){
    const{setNotification, setMenu, setPop} = useContent()
    const{setUser, user, token} = useAuth();
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
    const [newUser, setNewUser] = useState({
        id:user.id,
        name:user.name,
        status: Boolean(user.status)
    });
    
    const handleChange = (event) => {
        const{name,value} = event.target
        setNewUser((data)=>({
            ...data,
            [name]: value
        }))
    }
   
    const handleSave = async() => {
        try {
            const response = await axios.put(`http://getdata.local/api/user/${newUser.id}`,newUser,{
                params: { db_name: user.db_name },
                headers: {  "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                }})
            console.log(response.data.content)
            if(response.status==200){
                setUser(response.data.user)
                setNotification({
                    frame:true,
                    title:'Yur profile was update successfully!',
                    message: `User name: ${response.data.content}`
                })
            }
        } catch (error) {
            setNotification({
                frame:true,
                title: (error.response.data.message)? error.response.data.message : 'Unknown error', 
                message: (error.response.data.content)? error.response.data.content :error.message 
            })
        }
      
    }
   
   useEffect(()=>{
    const data = async() =>{
        try {
            const response = await axios.get('http://getdata.local/api/user/search',{
                params: { db_name: user.db_name, id: user.id },
                headers: {  "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                }})
            // console.log(response.data)
            setNewUser(response.data.content)
        } catch (error) {
            console.error('error buscando usuario', error)
        }
    }
    data()
   },[])
    return(
        <>
            <h4>EDIT MY PROFILE</h4>
            <div className="list-grid">
                <div className="list-left">
                    <div className="list-levels-div">
                        <h5>DETAILS</h5>
                        <div className="list-levels-details save-new-user">
                            <input type="hidden" name='project' value={user.project}/>
                            <input type="hidden" name='password' value='123'/>
                            <p>
                                <label>ID: </label> <br /> 
                                <input type="text" 
                                    placeholder={user.id}
                                    disabled
                                    className="ipt-id"
                                />
                            </p>
                            <p>
                                <label>NAME: </label> <br /> 
                                <input type="text" 
                                    name='name' 
                                    value={newUser.name}
                                    onChange={(event)=>handleChange(event)}
                                />
                            </p>
                            <p>
                                <label>EMAIL: </label><br /> 
                                <input type="email" 
                                    placeholder={user.email}
                                    disabled
                                />
                            </p>
                            <p className="new-user-level">
                                <label>ACCESS LEVEL: </label> <br /> 
                                <input type="text" 
                                    placeholder={user.level.name}
                                    disabled
                                />
                            </p>
                            <p className="new-user-level">
                                <label>STATUS:</label><br />
                                   <select name='status' onChange={(event)=>handleChange(event)}>
                                      <option
                                        name = 'status'
                                        value = "true"
                                      >
                                            Active
                                      </option>
                                      <option
                                        name = 'status'
                                        value="false"
                                      >
                                            Inactive
                                      </option>
                                   </select>
                            </p>
                        </div>
                        
                        <div className="list-levels-details save-new-user">
                           
                        </div>
                       
                    </div>
                    <div className="list-levels-div">
                        {/* <h5>PHOTO</h5>   */}
                        
                    </div>
                </div>
            
                <div className="new-right">
                    <br />
                    <button type='button' className="btn-nav-active">EDIT</button>
                    <br /><hr /><br />
                    <button className="tool-btn-save" onClick={() => handleSave()}>CONFIRM</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div>       
        </>          
    )
}