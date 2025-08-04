import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";


export default function DeleteUser(){
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
    const [userList, setUserList] = useState([]);
    const [userDel, setUserDel] = useState({
        id:'',
        email:'',
        project:'',

    })
    const handleChange = (event) => {
        const idOption = event.target.value;
        if(idOption===1){
            setNotification({
                frame:true,
                title:'You can\'t delete a admin user!',
                message: 'Try a different user'
            })
            setUserDel({id:'',email:'',project:'',})
            return;
        }
        const selectedOption = event.target.options[event.target.selectedIndex];
        setUserDel({
            id: Number(selectedOption.getAttribute('value')),
            email: selectedOption.getAttribute('email'),
            project: selectedOption.getAttribute('project'),
        })    
    }
    const HandleDelete = async () => {
        if(userDel.id == Number(0)){
            setNotification({
                frame:true,
                title:'Invalid user details',
                message: 'Please, select a valid user'
            })
            setUserDel({id:'',email:'',project:'',})
            return;
        }else if(userDel.id ===1){
            setNotification({
                frame:true,
                title:'You can\'t delete an admin user!',
                message: 'Try a different user'
            })
            setUserDel({id:'',email:'',project:'',})
            return;
        }else{
            try{
                const response = await axios.delete(`http://getdata.local/api/user/${userDel.id}`, {
                    params: { db_name: user.db_name, userId:user.id },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    console.log(response.data)
                    if(response.status==200){
                        setUser(response.data.user)
                        setUserList(response.data.content[0])
                        setNotification({
                            frame:true,
                            title:'User deleted successfully',
                            message:`The user ${response.data.content[1]} was deleted`,
                        })
                    }
            } catch (error) {
                setNotification({
                    frame:true,
                    title: error.response.data.message,
                    message: error.response.data.content,
                })
            }
        }
    }    
    useEffect(() => {
        const data = async() =>{
           try {
                const response = await axios.get("http://getdata.local/api/user",{
                    params: { db_name: user.db_name },
                    headers:{  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                    }
                })
                // console.log(response.data.content)
                setUserList(response.data.content)
           } catch (error) {
                console.error("Error requiring levels",error)
           }
        };
        data();
    }, []);
    return(
        <>
            <h4>DELETE USER</h4>
            <div className="new-grid">            
                <div className="new-left">
                   <div className="deleteAccessArea">
                        <h5>USER DETAILS</h5>
                        <p>
                            <select name="" id="" className="delete-access-slt" onChange={(event)=> handleChange(event)}>
                                <option value='' name='' description='' >Choose an user</option>
                                {userList.map((item)=>(
                                    <option key={item.id} 
                                            value={item.id}
                                            email={item.email}
                                            project={item.project}
                                        >
                                        {item.email}
                                    </option>
                                ))}
                                
                            </select>
                            <label htmlFor="">ID: <input type="text"  value={userDel.id} className="ipt-id" disabled/></label>
                            <label htmlFor="">NAME: <input type="text" value={userDel.email} disabled/></label>
                            <label htmlFor="">PROJECT: <input type="text" value={userDel.project} style={{width:'360px'}} disabled/></label>
                        </p>
                   </div>
                </div>
                
                <div className="new-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listUser')}>LIST/EDIT</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newUser')}>ADD NEW</button>
                    <button type='button' className="btn-nav-active" >DELETE</button>
                    <br /><hr /><br />
                    <button className="tool-btn-save" onClick={() => HandleDelete()}>CONFIRM</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div>       
        </>          
    )
}