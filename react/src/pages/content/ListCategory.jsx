import { useContent } from "../../context/ContentContext"
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { unlock } from "../../utils/unlockUtils";

export default function ListCategory(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();

// == OBJETOS =======================================
    const [categoryList, setCategoryList] = useState([])
  
// == FUNCOES ======================================
    // == ... ==

// ==  HOOK useEffect ======================================
    // == O OBJETO RECEBIDO LISTA AS CATEGORIAS FILTRADAS COM BASE NA REGIAO
    // == APENAS AS CATEGORIAS RELACIONADAS AS MESMAS REGIOES AS QUAIS O USUARIO LOGADO ESTA RELACIONADO SERAO RECEBIDAS
        useEffect(() => {
            const data = async() =>{
                try {
                    const response = await axios.get('http://getdata.local/api/category',{
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }})
                    // console.log(response.data)
                    if(response.status==200){
                        setCategoryList(response.data.content)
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
            <h4>LIST CATEGORY</h4>
            <div className="full-form">
                {unlock(user, 'categories','list') &&
                    <div className="full-form-left">
                        <div className="full-form-left-container">
                            <h5>DETAILS</h5>
                            <table className="categoryTable">
                                <thead>
                                    <tr>
                                        <th>ID</th><th>NAME</th><th>DESCRIPTION</th><th>RELATED REGIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {
                                        categoryList.map((item)=>(
                                            <tr key={item.id}>
                                                <td>{item.id}</td>
                                                <td>{item.name}</td>
                                                <td>{item.description}</td>
                                                <td>
                                                    {item.regions.map((val)=>(
                                                        <i key={val.id}>{val.name}&nbsp; &nbsp; </i>
                                                    ))}
                                                </td>
                                            </tr>
                                        ))
                                    }
                            
                                </tbody>
                            </table>  
                        </div>
                        {/* <div className="full-form-left-container"> */}
                            <div className="info-text">
                                "Incidents in the system are grouped into three default categories: Crime, Accident, and Other. 
                                You can create additional categories at any time to better suit your needs."
                            </div>
                        
                        {/* </div> */}
                    </div>
                }
                {!unlock(user, 'categories','list') &&
                    <div className="info-text unlocked">
                        YOUR CURRENT ACCESS LEVEL DOES NOT INCLUDE THIS FEATURE
                    </div>
                }
                {unlock(user, 'categories','list') &&
                    <div className="full-form-right">
                        <br />
                        <button type='button' className="btn-nav-active">LIST</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newCategory')}>ADD NEW</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editCategory')}>EDIT</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteCategory')}>DELETE</button>
                        <br/><hr/><br/>
                        <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                    </div>
                }
            </div>       
        </>          
    )
}