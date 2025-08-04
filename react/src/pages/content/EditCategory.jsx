import { useState, useEffect } from "react";
import { useContent } from "../../context/ContentContext"
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

export default function EditCategory(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();

// == OBJETOS =======================================
    // == OBJETO PARA LISTAGEM DE REGIAO NO SELECT ==
        const [categoryList, setCategoryList] = useState([])
    // == OBJETO PARA ENVIO DA REGIAO A SER EDITADA ==
        const [objEdit, setObjEdit] = useState({
                id:'',
                name:'',
                description:'',
                regions:[],
                link:[],
            }) 
    // == OBJETO PARA LISTAR REGIONS NAO ASSOCIADAS A CATEGORIA ==
        const [regionList, setRegionList] = useState([])

// == FUNCOES ======================================
    // == ATUALIZA O OBJETO objEdit COM A OPCAO ESCOLHIDA NO SELECT ==
        const handleSelect = (event) =>{
            const selectedOption = event.target.options[event.target.selectedIndex];
            const regionsIds = categoryList.find(item => item.id==event.target.value)?.regions_ids
            setObjEdit({
                id: event.target.value,
                name: selectedOption.getAttribute('name'),
                description: selectedOption.getAttribute('description')|| "",
                regions: categoryList.find(item => item.id == event.target.value)?.regions,
                link: regionList.filter(item => !regionsIds.includes(item.id))
            })    
            
        }
    // == ATUALIZA O OBJETO objEdit COM O EVENTO DOS INPUTS ==
        const handleLink = (event) => {
            const{value, checked} = event.target
            if(checked){
                setObjEdit((data) => {
                    const objAdd = objEdit.regions.filter((val) => val.id);
                    const itemAdd = objEdit.link.filter((item) => item.id == Number(value) )
                    objAdd.push(itemAdd[0]);
                    return{
                        ...data,
                        link: objEdit.link.filter((item) => item.id !== Number(value) ),
                        regions: objAdd,
                    }
                })
            }else{
                if(objEdit.regions.length > 1 ){ 
                    setObjEdit((data) => {
                        const objAdd = objEdit.link.filter((val) => val.id);
                        const itemAdd = objEdit.regions.filter((item) => item.id == Number(value) )
                        objAdd.push(itemAdd[0]);
                        return{
                            ...data,
                            regions: objEdit.regions.filter((item) => item.id !== Number(value) ),
                            link: objAdd,
                        }
                    })
                }else{
                    setNotification({
                        frame:true,
                        title: 'Important!',
                        message: 'At least one Region must be associated to the category',
                    })
                    const lastOne = document.getElementById(event.target.id)
                    lastOne.checked = true
                }
            }
        }
    // == ATUALIZA O OBJETO objEdit COM O NOVO VALOR A SER ATUALIZADO ==
        const handleCategory = (event) => {
            const {name, value} = event.target
                setObjEdit((data)=>({
                        ...data,
                        [name] : value           
                }))
        }
    // == ENVIA A REQUISICAO update  COM O OBJETO objEdit ==
        const handleConfirm = async () => {
            if(objEdit.description==''){
                setNotification({
                    frame:true,
                    title:'Error validating description field',
                    message:'The description field is required.' 
                })
            }else{
                try{
                    const response = await axios.put(`http://getdata.local/api/category/${objEdit.id}`, objEdit, {
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }})
                        // console.log(response.data)
                        if(response.status==200){
                            setUser(response.data.user)
                            setNotification({
                                frame:true,
                                title:'Category created Successfully',
                                message:response.data.content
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
        }
// ==  HOOK useEffect ======================================
    // == LISTAGEM DE TODAS AS REGIOES ==
        useEffect(() => {
            const data = async() =>{
                try {
                    const response = await axios.get('http://getdata.local/api/region',{
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }})
                    if(response.status==200){
                        setRegionList(response.data.content)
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
                    if(response.status==200){
                        setObjEdit({
                            id: response.data.content[0].id,
                            name: response.data.content[0].name,
                            description: response.data.content[0].description,
                            regions: response.data.content[0].regions,
                            link: regionList.filter(item => !response.data.content[0].regions_ids.includes(item.id)),
                        })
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
        },[regionList]);
   
    return(
        <>
            <h4>EDIT CATEGORY</h4>
            <div className="full-form">
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="category-new-cols">
                            <p>
                                <select onChange={(event) => handleSelect(event)}>
                                        {
                                            categoryList.map((item)=>(
                                                <option 
                                                    key = {item.id} 
                                                    value = {item.id}
                                                    name = {item.name}
                                                    description = {item.description}
                                                >{item.id}   - {item.name}</option>
                                            ))
                                        }
                                </select>
                            </p>

                            <p>
                                <label>NAME</label><br />
                                <input type="text" 
                                    name='name' 
                                    placeholder={objEdit.name}
                                    value={objEdit.name}
                                    onChange={(event) => handleCategory(event)} 
                                    disabled
                                />
                            </p>
                            <p>
                                <label>DESCRIPTION</label><br />
                                <input type="text" className="full-form-input-description" 
                                    name='description'
                                    value={objEdit.description || ""}
                                    onChange={(event) => handleCategory(event)} 
                                />
                            </p>
                        </div> 
                        
                    </div>
                    <div className="full-form-left-container">
                        <h5>ASSOCIATE REGION</h5>
                        <h6 className="link-region">UNCHECK THE REGION YOU WISH TO REMOVE FROM THIS CATEGORY, BUT AT LEAST ONE REGION MUST REMAIN ASSOCIATED</h6>
                        <div className="category-list-region-cols">
                            {
                                objEdit.regions.map((item)=>(
                                    <p key={item.id}>
                                        <input type="checkbox" name='regions' value={item.id} id={item.name} onChange={(event)=> handleLink(event)} defaultChecked/>
                                        <label>{item.name}</label>
                                    </p>
                                ))
                            }
                        </div>

                        { (objEdit.link.length > 0) && 
                        <>
                            <h6 className="link-region">CHECK THE REGION YOU WISH TO ASSOCIATE TO THIS CATEGORY</h6>
                            <div className="category-list-region-cols">
                                {
                                    objEdit.link.map((item)=>(
                                        <p key={item.id}>
                                            <input type="checkbox" name='link' value={item.id} id={item.name} onChange={(event)=> handleLink(event)}/>
                                            <label htmlFor="">{item.name}</label>
                                        </p>
                                    ))
                                }
                            </div>
                        </>}
                        <br />
                    </div>
                </div>

            <div className="full-form-right">
                <br />
                <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listCategory')}>LIST</button>
                <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newCategory')}>ADD NEW</button>
                <button type='button' className="btn-nav-active" >EDIT</button>
                <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteCategory')}>DELETE</button>
                <br/><hr/><br/>
                <button className="tool-btn-save"  onClick={() => handleConfirm()}>SAVE</button>
                <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
            </div>
        </div> 
    </>     
    )
}