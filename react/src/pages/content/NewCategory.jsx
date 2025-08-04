import { useState, useEffect } from "react";
import { useContent } from "../../context/ContentContext"
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

export default function NewCategory(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();

// == OBJETOS =======================================
    // == OBJETO PARA O ENVIO DA CATEGORIA ==
        const[category, setCategory] = useState({
            user_id:user.id,
            region_id: user.default_region, 
            name:'',
            description:'',
        });

// == FUNCOES ======================================
    // == ATUALIZA OBJETO category PARA SER ENVIADO NA REQUISICAO POST ==
        const handleCategory = (event) =>{
            const{name, value} = event.target
            setCategory((data) => ({
                ...data,
                [name]:value
            }))
        }

    // ==  VALIDACAE DE INPUTS 
        const handleSave = () => {
            if(category.name==''){
                setNotification({
                    frame:true,
                    title:'Error validating name field',
                    message:'The name field is required.' 
                })
            }else{
                setNotification({
                    frame:true,
                    title:'Attention Required',
                    message: 'The new category will be visible only in the default region. Edit it if you want it to appear in other regions.',
                    functionExist:true,
                    functionData: saveCategory
                })
            };
        }
    // ==  ENVIO DA REQUISICAO AXIOS POST
        const saveCategory = async() =>{
            try{
                const response = await axios.post('http://getdata.local/api/category', category, {
                    params: { db_name: user.db_name },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    // console.log(response.data)
                    if(response.status==200){
                        setUser(response.data.user)
                        setNotification({
                            frame:true,
                            title:'Category created Successfully',
                            message:`The Category ${response.data.content} was created`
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
    return(
        <>
            <h4>NEW CATEGORY</h4>
            <div className="full-form">
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="category-new-cols">
                            <p>
                                <select name='region_id' onChange={(event) => handleCategory(event)}>
                                    {
                                        user.additional_regions.map((item)=>{
                                            if(item.id===user.default_region){
                                                return(        
                                                    <option 
                                                        key={item.id}
                                                        name='region_id'
                                                        value={item.id}>
                                                            {item.name}
                                                    </option>  
                                                ) 
                                            }
                                        }
                                            
                                    )}
                                </select>
                            </p>
                            <p><label>NAME</label><br />
                                <input type="text"
                                    name='name'
                                    onChange={(event) => handleCategory(event)}
                                    value={category.name}

                                />
                            </p>
                            <p><label>DESCRIPTION</label><br />
                                <input className="full-form-input-description" type="text"
                                    name='description'
                                    onChange={(event) => handleCategory(event)}
                                    value={category.description}

                                />
                            </p>
                            <p>

                            </p>
                        </div>
                    </div>
                </div>
                <div className="full-form-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listCategory')}>LIST</button>
                    <button type='button' className="btn-nav-active" >ADD NEW</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editCategory')}>EDIT</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteCategory')}>DELETE</button>
                    <br/><hr/><br/>
                    <button className="tool-btn-save" onClick={() => handleSave()}>SAVE</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div> 
        </>       
    )
}

