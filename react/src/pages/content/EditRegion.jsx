import React, { useEffect, useState } from "react";
import { useContent } from "../../context/ContentContext"
import { regionUtil, addNewVisitor } from "../../utils/regionUtil";
import { useAuth } from "../../context/AuthContext";
import { validateEmail } from "../../utils/validateUtil";
import axios from "axios";
import { unlock } from '../../utils/unlockUtils';

export default function EditRegion(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();
// == OBJETOS =======================================
    // == OBJETO PARA LISTAGEM DE REGIAO NO SELECT ==
        const [regionList, setRegionList] = useState([])
    // == OBJETO PARA ENVIO DA REGIAO A SER EDITADA ==
        const [objEdit, setObjEdit] = useState({
                id:'',
                name:'',
                description:'',
                public:0,
                active:0,
            }) 
// == FUNCOES ======================================
    // == ATUALIZA O OBJETO objEdit COM A OPCAO ESCOLHIDA NO SELECT ==
        const handleObjEdit = (event) =>{
            const selectedOption = event.target.options[event.target.selectedIndex];
            setObjEdit({
                id: event.target.value,
                name: selectedOption.getAttribute('name'),
                description: selectedOption.getAttribute('description'),
                public: Number(selectedOption.getAttribute('public')),
                active: Number(selectedOption.getAttribute('active'))
            })    
        }
    
    // == ATUALIZA O OBJETO objEdit COM O NOVO VALOR A SER ATUALIZADO ==
        const handleRegion = (event) => {
            const {name, value, type} = event.target
                if(type=='radio'){
                    setObjEdit((data)=>({
                        ...data,
                        [name] : Number(value)           
                    }))
                }else{
                    setObjEdit((data)=>({
                        ...data,
                        [name] : value           
                    }))
                }
                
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
                // console.log(objEdit)
                try{
                    const response = await axios.put(`http://getdata.local/api/region/${objEdit.id}`, objEdit, {
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }})
                        console.log(response.data.content[3])
                        if(response.status==200){
                            setRegionList(response.data.user.additional_regions)
                            // setRegionList(response.data.content[3])
                            setNotification({
                                frame:true,
                                title:'Region Updated Successfully',
                                message:`The Region ${response.data.content[0]} was updated`
                            })
                        }
                } catch (error) {
                    console.error('Erro ao buscar as regiões:', error);
                }
            };
        }
        
    


    // ====================================================================================
    // constantes a serem revisadas na implementacao de visitantes  -----------------------
        // const handleSave = async () => {
        //     if(region.description=='' && region.name==''){
        //         setNotification({
        //             frame:true,
        //             title:'Error validating name and description fields',
        //             message:'The name and description fields are required.' 
        //         })
        //     }else{
        //         const status = await regionUtil(region,token)
        //         if(status===200){
        //             setNotification({
        //                 frame:true,
        //                 title:'Region created successfully',
        //                 message:'Occurrences are grouped by regions, please set a region to handle the registered occurrences.'
        //             })
        //             regionReset()
        //         }else{
        //             setNotification({
        //                 frame:true,
        //                 title:'Error creating region',
        //                 message:'Error Code '.concat(status)
        //             })
        //             regionReset()
        //         }
        //     }
            
        // }
        // const regionReset = () => {
        //     setRegion({
        //         userId: user.id,
        //         name : '',
        //         description : '',
        //         invitedUser:[{
        //             visitorName : '',
        //             visitorEmail: '',
        //             listOccurrence : false,
        //             listRegion : false,
        //             listIncident : false,
        //             editOccurrence : false,
        //             editRegion : false,
        //             editIncident : false,
        //             deleteOccurrence : false,
        //             deleteRegion : false,
        //             deleteIncident : false,
        //             generateReport : false,
        //             createEditLayout : false,
        //             saved : false,
        //         }]
        //     })
        // }
        // const removeVisitor = (index) => {
        //     setRegion((data) => ({
        //         ...data,
        //         invitedUser: data.invitedUser.filter((item, i) => index !== i)
        //     })
        //     )
        // }
        // const checkEmail = () =>{
        //     const lastEmail = region.invitedUser.map((item)=>{if(item.saved===false) return item.visitorEmail});
        //     validateEmail(lastEmail.pop(), setNotification, token, 'checkEmail')
        // }
        // const addVisitor = async(index) => {
        //     const lastUser = region.invitedUser.map((item)=>{if(item.saved===false) return item.visitorName});
        //     const lastEmail = region.invitedUser.map((item)=>{if(item.saved===false) return item.visitorEmail});
        //     const checked = await addNewVisitor(lastUser.pop(),lastEmail.pop(),setNotification, token, setRegion, index, user.id);
        // };         
        
       
        const handlePopClick = (nameFrame) => {
            setPop({
                frame:true,
                name:nameFrame
            })
        }
    // constantes a serem revisadas na implementacao de visitantes  -----------------------
    // ====================================================================================

// ==  HOOK useEffect ======================================
    useEffect(() => { 
        setRegionList(user.additional_regions)
        console.log(user)
    },[])
    return(
        <>
            <h4>EDIT REGION</h4>
            <div className="full-form">
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="region-del-cols">
                            <p>
                                <select onChange={(event) => handleObjEdit(event)}>
                                        {
                                            regionList.map((item)=>(
                                                <option 
                                                    key = {item.id} 
                                                    value = {item.id}
                                                    name = {item.name}
                                                    description = {item.description}
                                                    public = {item.public}
                                                    active = {item.active}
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
                                    disabled
                                />
                            </p>
                            <p>
                                <label>DESCRIPTION</label><br />
                                <input type="text" className="full-form-input-description" 
                                    name='description'
                                    value={objEdit.description}
                                    onChange={(event) => handleRegion(event)} 
                                />
                            </p>
                        </div>

                        <div className="region-del-cols">
                            <p></p>
                            <p>
                                <label>ACTIVE</label><br />
                                <input type="text"  
                                    name='active'
                                    placeholder={(objEdit.active)? 'YES' : 'NO'}
                                    disabled
                                />
                            </p>
                            <p>
                                <label>VISIBILITY</label><br />
                                <input type="radio"  
                                    name='public'
                                    value={Number(0)}
                                    onChange={(event)=>handleRegion(event)}
                                    checked={(objEdit.public)?false:true}
                                /><label>PRIVATE</label>
                                &nbsp;&nbsp;
                                <input type="radio"  
                                    name='public'
                                    value={Number(1)}
                                    onChange={(event)=>handleRegion(event)}
                                    checked={(objEdit.public)?true:false}
                                /><label> PUBLIC</label>

                            </p>

                        </div>
                    </div>
                </div>
                <div className="full-form-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listRegion')}>LIST</button>
                    {unlock(user, 'regions', 'create') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newRegion')}>ADD NEW</button>
                    }
                    {unlock(user, 'regions', 'edit') && 
                        <button type='button' className="btn-nav-active">EDIT</button>
                    }
                    {unlock(user, 'regions', 'delete') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteRegion')}>DELETE</button>
                    }
                    {unlock(user, 'regions', 'list_zones') && 
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('zones')}>ZONES</button>
                    }
                    <br /><hr /><br />
                    {unlock(user, 'regions', 'edit') && 
                        <button className="tool-btn-save" onClick={() => handleConfirm()}>CONFIRM</button>
                    }
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div> 
        </>       
    )
}

