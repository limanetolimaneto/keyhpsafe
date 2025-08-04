import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";


export default function NewAccess(){
    const{setNotification} = useContent()
    const{setUser, user, token} = useAuth();
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
    const [levels, setLevels] = useState([]);
    const [newLevel, setNewLevel] = useState({
        name:'',
        description:''
    });
    const handleChange = (event) => {
        let {name, value} = event.target
        setNewLevel((data)=>({
            ...data,
            [name]:value
        }))
    }
    const handleSave = async () => {
        if(newLevel.name==''){
            setNotification({
                frame:true,
                title:'Error validating name field',
                message:'The name field is required.' 
            })
        }else{
            try{
                const response = await axios.post('http://getdata.local/api/level', newLevel, {
                    params: { db_name: user.db_name, userId:user.id },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    if(response.status==200){
                        setUser(response.data.user)
                        setNotification({
                            frame:true,
                            title:'Access Level created Successfully',
                            message:`The Level ${response.data.content} was created`
                        })
                    }
            } catch (error) {
                console.error('Error saving Incident:', error);
            }
        };
    }
    const {setMenu, setPop} = useContent();
    useEffect(() => {
        const data = async() =>{
            try {
                const response = await axios.get('http://getdata.local/api/level',{
                    params: { db_name: user.db_name },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                setLevels(response.data.content)
            } catch (error) {
                console.error('Erro ao buscar users:', error);
            }
        };
        data();
        
    }, [user]);
    
    return(
        <>
            <h4>NEW ACCESS LEVEL</h4>
            <div className="list-grid">
                <div className="list-left">
                    <div className="list-levels-div">
                        <h5>DETAILS</h5>
                        <div className="list-levels-details">
                            <p>
                                <label>NAME: </label> <br /> <input type="text" name='name' onChange={(event) => handleChange(event)}/>
                            </p>
                            <p>
                                <label>DESCRIPTION: </label><br /> <input type="text" name='description' onChange={(event) => handleChange(event)} className="input-description"/>
                            </p>
                        </div>
                    </div>
                    <div className="list-levels-div">
                        <h5>RECORDED ACCESS LEVELS</h5>  
                        <div>
                            <div>
                                <table className="accessTable">
                                    <thead>
                                        <tr className="mainRow">
                                            <th>ID</th><th>ACCESS</th><th>DESCRIPTION</th>
                                        </tr>
                                    </thead>
                                </table>
                            </div>
                            <div className="div-levels-scroll-new">
                                <table className="accessTable">
                                    <tbody>
                                        {levels.map((val)=>(
                                            <React.Fragment key={val.id}>
                                                <tr  className="mainRow">
                                                    <td>{val.id}</td>
                                                    <td>{val.name}</td>
                                                    <td>{val.description}</td>
                                                </tr>
                                            </React.Fragment>
                                        ))
                                        } 
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            
                <div className="new-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('accessLevel')}>LIST/EDIT</button>
                    <button type='button' className="btn-nav-active" >ADD NEW</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteAccess')}>DELETE</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('userAccess')}>USER ACCESS</button>
                    <br /><hr /><br />
                    <button className="tool-btn-save" onClick={() => handleSave()}>CONFIRM</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div>       
        </>          
    )
}