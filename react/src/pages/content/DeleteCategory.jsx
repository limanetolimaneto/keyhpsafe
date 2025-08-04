import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../context/ContentContext"
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { unlock } from '../../utils/unlockUtils';

export default function DeleteCategory(){
// == REACT HOOKS ========================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setNotification} = useContent();

// == OBJETOS ==============================================
    // == OBJETO PARA LISTAR CATEGORIAS NO SELECT ==
        const [catList, setCatList] = useState([]);
    // == OBJETO A SER ATUALIZADO PELO SELECT E ENVIADO PELA REQUISICAO delete ==
        const [objDelete, setObjDelete] = useState({
            id:'',
            name:'',
            description:''
        }) 

// == FUNCOES ==============================================
    // == ATUALIZA O OBJETO objDelete  PELO EVENTO DO SELECT ==
        const handleObjDelete = (event) =>{
                const selectedOption = event.target.options[event.target.selectedIndex];
                setObjDelete({
                    id: selectedOption.getAttribute('value'),
                    name: selectedOption.getAttribute('name'),
                    description: selectedOption.getAttribute('description') || "",
                })    
            }

    // == ENVIA REQUISICAO delete ==
        const deleteCategory = async() => {
            try {
                const id = Number(objDelete.id)
                const response = await axios.delete(`http://getdata.local/api/category/${id}`, {
                                    params: { db_name: user.db_name},
                                    headers: {
                                        Authorization: `Bearer ${token}` // se precisar autenticar
                                    }
                                })
                console.log(response.data.resp)
                if(response.status==200){
                    setUser(response.data.user)
                    setNotification({
                        frame:true,
                        title: response.data.message,
                        message:response.data.content,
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

    // == EXIBE ALERTA E CHAMA A FUNCAO deleteCategory ==
        const handleDel = async () => {
            setNotification({
                frame:true,
                title:`Are you sure you want to delete the category ${objDelete.name} ?`,
                message: 'This action is irreversible.',
                functionExist:true,
                functionData: deleteCategory
            })
        }
// ==  HOOK useEffect ======================================
    useEffect(() => {
            const data = async() =>{
                try {
                    const response = await axios.get('http://getdata.local/api/category',{
                        params: { db_name: user.db_name },
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }})
                    // console.log(response.data)
                    if(response.status==200){
                        setCatList(response.data.content)
                        setObjDelete({
                            id:Number(response.data.content[0].id),
                            name:response.data.content[0].name,
                            description:response.data.content[0].description,
                        })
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
            <h4>DELETE CATEGORY</h4>
            <div className="full-form">        
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="category-new-cols">
                            <p>
                                <select onChange={(event) => handleObjDelete(event)}>
                                    {
                                        catList.map((item)=>(
                                            <option 
                                                key={item.id} 
                                                value={item.id}
                                                name={item.name}
                                                description={item.description || ""}
                                            >{item.name}</option>
                                        ))
                                    }
                                </select>
                            </p>
                            <p>
                                <label>NAME</label><br/>
                                <input type="text"
                                    name='name' 
                                    placeholder={objDelete.name}
                                    disabled
                                />
                            </p>
                            <p>
                                <label>DESCRIPTION</label><br/>
                                <input type="text" className="full-form-input-description" 
                                    name='description' 
                                    placeholder={objDelete.description || ""}
                                    disabled
                                />
                            </p>
                        </div>
                       
                    </div>
                    <div className="full-form-left-container">
                        <h5>ALERT</h5>
                        <p className="full-form-left-container-alert">
                            <h6>IMPORTANT!</h6>
                            <ol> 
                                <li>
                                    Categories that are linked to existing incidents cannot be deleted.
                                </li>
                                <li>
                                    If a category is deleted, it will be permanently removed from all regions where it is currently associated.
                                </li>
                            </ol>
                        </p>
                    </div>
                </div>
                <div className="full-form-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listCategory')}>LIST</button>
                    {unlock(user, 'categories', 'create') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newCategory')}>ADD NEW</button>
                    }
                    {unlock(user, 'categories', 'edit') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editCategory')}>EDIT</button>
                    }
                    {unlock(user, 'categories', 'delete') && 
                        <button type='button' className="btn-nav-active" >DELETE</button>
                    }
                    <br /><hr /><br />
                    {unlock(user, 'categories', 'delete') && 
                        <button className="tool-btn-save" onClick={() => handleDel()}>CONFIRM</button>
                    }
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div>
        </>          
    )
}