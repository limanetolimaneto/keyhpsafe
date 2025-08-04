import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";
import { newUserUtil} from "../../../utils/newUserUtil";

export default function NewUser(){
    const{setNotification, setMenu, setPop} = useContent()
    const{setUser, user, token} = useAuth();
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
    const [newUser, setNewUser] = useState({
        name:'',
        email:'',
        project: user.project,
        ownership: 'native',
        level_id:1, 
        status:false, 
        regions_ids:[], 
        default_region:0
    });
    const [users, setUsers] = useState([]);
    const [levels, setLevels] = useState([]);
    const [regions, setRegions] = useState([]);
    const [regionsAccess, setRegionsAccess] = useState([]);
    const handleChange = (event) => {
        const { name, value, type, checked} = event.target;
        const id = parseInt(value); 
        if(type==='checkbox'){
            setNewUser((data) => {
                const updatedRegions = checked
                    ? [...data.regions_ids, id] // Adiciona o ID se marcado
                    : data.regions_ids.filter(regionId => regionId !== id); // Remove o ID se desmarcado
                return {
                    ...data,
                    regions_ids: updatedRegions,
                };
            });
        }else{
            setNewUser((data) => ({
                ...data,
                [name]: type === 'radio' ? value === "true" : value, // converte para boleano
            }));
        }
    }
    useEffect(()=>{
        const newArray = newUser.regions_ids.map((item) => {
            const region = regions.find(val => val.id === item);
            return region ? { id: region.id, name: region.name } : null;
        }).filter(Boolean); // Remove os nulls, caso algum ID não seja encontrado
        setRegionsAccess(newArray)
    },[newUser])
   
    const handleSave = async () => {
        const selectedRegion = document.getElementsByName('default_region')[0].value;
        const filteredFields = newUserUtil( selectedRegion, setNotification, {newUser})
        if(filteredFields){
            try {
                const response = await axios.post('http://getdata.local/api/user', newUser, {
                    params: { db_name: user.db_name, userId:user.id },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    console.log(response.data)
                    if(response.status==200){
                        setUser(response.data.user)
                        setNotification({
                            frame:true,
                            title:'User created successfully!',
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
      
    }
   
    useEffect(() => {
        const data = async() =>{
            try {
                const[response1, response2, response3] = await Promise.all([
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
                    axios.get('http://getdata.local/api/region',{
                        params: { db_name: user.db_name },
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }}),
                ])
                    setUsers(response1.data.content);
                    setLevels(response2.data.content);
                    setRegions(response3.data.content)
            } catch (error) {
                console.error('Erro ao buscar users:', error);
            }
        };
        data();
        
    }, [user]);
    
    return(
        <>
            <h4>ADD NEW USER</h4>
            <div className="list-grid">
                <div className="list-left">
                    <div className="list-levels-div">
                        <h5>DETAILS</h5>
                        <div className="list-levels-details save-new-user">
                            <input type="hidden" name='project' value={user.project}/>
                            <input type="hidden" name='password' value='123'/>
                            <p>
                                <label>NAME: </label> <br /> 
                                <input type="text" 
                                    name='name' 
                                    value={newUser.name}
                                    onChange={(event) => handleChange(event)}
                                />
                            </p>
                            <p>
                                <label>EMAIL: </label><br /> 
                                <input type="email" 
                                    name='email' 
                                    value={newUser.email}
                                    onChange={(event) => handleChange(event)}
                                />
                            </p>
                            <p className="new-user-level">
                                <label>ACCESS LEVEL: </label> <br /> 
                                <select name='level_id' onChange={(event) => handleChange(event)} >
                                    {levels.map((item)=>(
                                        <option key={item.id} value={item.id}>{item.name}</option>
                                    ))}
                                    
                                </select>
                            </p>
                            <p className="new-user-radio-active">
                                <label>STATUS:</label><br />
                                <input type="text" placeholder="INACTIVE" style={{textAlign:'center'}} disabled/>
                                {/* <label>STATUS:</label><br />
                                    <input 
                                        type="radio" 
                                        name="status" 
                                        value="true" 
                                        onChange={(event) => handleChange(event)} 
                                        checked={(newUser.status === true)? true : false} 
                                    /><label>ACTIVE</label>&nbsp;&nbsp;&nbsp;&nbsp;

                                    <input 
                                        type="radio" 
                                        name="status" 
                                        value="false" 
                                        onChange={(event) => handleChange(event)} 
                                        checked={(newUser.status === true)? false : true} 
                                    /><label>INACTIVE</label> */}
                            </p>
                        </div>
                        
                        <div className="list-levels-details save-new-user">
                            {regions.map((item)=>(
                                    <p key={item.id}>
                                        <label>
                                            <input type="checkbox" 
                                                name={item.name} 
                                                value={item.id} 
                                                onChange={(event)=>handleChange(event)}
                                            /> {item.name}
                                        </label><br/>
                                       
                                    </p>
                                ))
                            }        
                            <p className="new-user-level">
                                <label>DEFAULT REGION: <br/>
                                    <select name='default_region' onChange={(event) => handleChange(event)}>
                                            <option value={0} >CHOOSE A DEFAULT REGION</option>
                                        {(regionsAccess.length>0) &&
                                            regionsAccess.map((item, index)=>(
                                                <option key={index} 
                                                    value={item.id}
                                                    >{item.name}</option>
                                            ))
                                        }
                                    </select></label> <br /> 
                            </p>
                        </div>
                       
                    </div>
                    <div className="list-levels-div">
                        <h5>RECORDED USERS</h5>  
                        <div>
                            <div>
                                <table className="accessTable">
                                    <thead>
                                        <tr className="mainRow">
                                            <th>ID</th><th>NAME</th><th>EMAIL</th><th>ACCESS LEVEL</th>
                                        </tr>
                                    </thead>
                                </table>
                            </div>
                            <div className="div-levels-scroll-new">
                                <table className="accessTable">
                                    <tbody>
                                        {users.map((val)=>(
                                            <React.Fragment key={val.id}>
                                                <tr  className="mainRow">
                                                    <td>{val.id}</td>
                                                    <td>{val.name}</td>
                                                    <td>{val.email}</td>
                                                    <td>{val.level.name}</td>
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
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listUser')}>LIST/EDIT</button>
                    <button type='button' className="btn-nav-active" >ADD NEW USER</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteUser')}>DELETE</button>
                    <br /><hr /><br />
                    <button className="tool-btn-save" onClick={() => handleSave()}>CONFIRM</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div>       
        </>          
    )
}