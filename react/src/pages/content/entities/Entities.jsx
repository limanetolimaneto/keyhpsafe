import { useState, useEffect } from "react";
import { useContent } from "../../../context/ContentContext"
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";
import React from 'react';
import { unlock } from "../../../utils/unlockUtils";

export default function Entities(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();

// == OBJETOS =======================================
    // == ESTADO USADO PARA EXIBIR/ESCONDER LINHA COM INFORMACOES EXTRAS ==
        const [showAccess, setshowAccess] = useState(0);

    // == OBJETO PARA LISTAGEM DE ENTIDADES, TIPOS, GRUPOS E REGIOES ==
        const [entityList, setEntityList] = useState([])
        const [typeList, setTypeList] = useState([])
        const [groupList, setGroupList] = useState([])
        const [region, setRegion] = useState([])
    // == OBJETO USADO PARA CONTROLAR VISIBILIDADE DA IMAGEM (ORIGINAL OU A SER ATUALIZADA)
        const [showEditImg, setShowEditImg] = useState({
            img: '',
            evdc:'',
        })

    // == OBJETO PARA ENVIAR NOVOS VALORES DE ENTIDADES DE CASO NA REQUISICAO PUT ==
        const [objEdit, setObjEdit] = useState({
            id:0,
            name:'',
            description:'',
            code:'',
            display:'',
            group:'',
            notes:'',
            type:0,
            public_exposure_evidence_txt:'',
            public_exposure_evidence_obj:'',
            img:'',
            img_obj:'',
            regions:[],
            links:[],
        })

// == FUNCOES ======================================
    // == FUNCAO CARREGA A NOVA IMAGEM (CASO ANAXADA) NO FORMULARIO ==
        const imgExpose = (event,cmd) => {
            const file = event.target.files[0];
            if (file) {
                const url = URL.createObjectURL(file);  // Opção 1: Usando URL.createObjectURL (mais simples)
                setShowEditImg((data) => ({
                    ...data,
                    [cmd]:url,
                }));
                setObjEdit((data)=>({
                    ...data,
                    [(cmd==='img')?'img_obj':'public_exposure_evidence_obj']:file
                }))
            }
        }
    // == CHAMA O COMPONENT ==
        const handleImg = (cmd) => {
            setNotification({
                frame:true,
                title:'UPLOAD NEW IMAGE',
                message: 'By confirming this upload, the current image will be replaced with the new one',
                functionExist:false,
                functionData:null,
                inputFile: <><label className="file-label" htmlFor="arquivo">UPLOAD</label><input type="file" id="arquivo" onChange={(event) => imgExpose(event,cmd)}/></>
            })
        }
    // == ATUALIZA ESTADO DE showAccess ==
        const handleShowAccess = (id) => {
            if(showAccess==id){
                setshowAccess(0)    
            }else{
                setshowAccess(id)
            }
        } 
    // == ATUALIZA AS REGIOES objEdit.regions e objEdit.links PELO EVENT DOS INPUTS ==
        const handleRegion = (event) => {
            if(!event.target.checked){
                const linksAdd = objEdit.links.filter(val => val.id); 
                linksAdd.push(objEdit.regions.filter(item => item.id == Number(event.target.value))[0])
                setObjEdit((data)=>({
                    ...data,
                    links: linksAdd,
                    regions: data.regions.filter(item => item.id !== Number(event.target.value)),
                    
                }))
            }else{
                const regionsAdd = objEdit.regions.filter(val => val.id); 
                regionsAdd.push(objEdit.links.filter(item => item.id == Number(event.target.value))[0])
                setObjEdit((data)=>({
                    ...data,
                    regions: regionsAdd,
                    links: data.links.filter(item => item.id !== Number(event.target.value)),
                    
                }))
            }
        }

    // == ATUALIZA O OBJETO objEdit... ==
        // == ATUALIZA AS REGIOES ACESSIVEIS DENTRO DO OBJETO objEdit
            const linkRegion = (regionIn) => {
                const regionInId = regionIn.map((item) => item.id)
                return region.filter(item => !regionInId.includes(item.id))
            } 
            const handleSelect = (event) => {
                setShowEditImg({img:'',evdc:''});
                const option = event.target.options[event.target.selectedIndex];   
                const id = option.getAttribute('value')
                if(id==0){
                        setObjEdit({
                            id: 0,
                            name: '',
                            description: '',
                            code : '',
                            display : 'name',
                            group : '',
                            notes : '',
                            type : 0,
                            public_exposure_evidence_txt: '',
                            public_exposure_evidence_obj: '',
                            img : '',
                            regions: []
                        })   
                    }else{
                        setObjEdit({
                            id: option.getAttribute('value'),
                            name: option.getAttribute('name'),
                            description: option.getAttribute('description') || "",
                            code : option.getAttribute('code') || '',
                            display : option.getAttribute('display'),
                            group : option.getAttribute('group') || '',
                            notes : option.getAttribute('notes') || '',
                            type : Number(option.getAttribute('type')),
                            public_exposure_evidence_txt : option.getAttribute('public_exposure_evidence_txt').split(',')[0] || '',
                            public_exposure_evidence_obj: '',
                            img : option.getAttribute('img') || '',
                            regions: JSON.parse(option.getAttribute('regions')),
                            links:linkRegion(JSON.parse(option.getAttribute('regions')))
                        })   
                    }
            
            }

    // == ATUALIZA O objEdit COM OS NOVOS VALORES DOS INPUTS ==
        const handleChange = (event) => {
            const { name, value } = event.target
            setObjEdit((data) => ({
                ...data,
                [name]:value                
            }))
        }

    // == FAZ A REQUISICAO PUT ==
        const saveEdit = async() => {
            const formData = new FormData();
            formData.append('img_obj', objEdit.img_obj); 
            formData.append('evdc_obj', objEdit.public_exposure_evidence_obj); 
            delete objEdit.img_obj;
            delete objEdit.public_exposure_evidence_obj;
            formData.append('entity', JSON.stringify(objEdit));
            formData.append('_method', 'PUT');
            try {
                // ===================== OBSERVACAO IMPORTANTE ===================== //
                // == O LARAVEL NAO IDENTIFICA FORMDATA EM REQUISICOES PUT, ENTAO == //
                // == ESTA REQUISICAO QUE DEVERIA SER PUT E POST POREM COM A CHAVE== //
                // ==  formData.append('_method', 'PUT'); ========================== //
                const response = await axios.post(`http://getdata.local/api/entity/${objEdit.id}`,formData,{
                    params: { db_name: user.db_name },
                    headers: {"Authorization": `Bearer ${token}`}
                });
                console.log(response.data)
                if(response.status ==200){
                     setNotification({
                            frame:true,
                            title: response.data.message,
                            message: response.data.content
                        })
                }
            } catch (error) {
                    if(error.response){
                        setNotification({
                            frame:true,
                            title:error.response.data.message,
                            message:error.response.data.content
                        })
                    }else{
                        console.error('Error updating entity:', error.response.content);
                    }
            }
        }
    // == EXIBE ALERTA E CHAMA AFUNCAO editEntity ==
        const handleConfirm = () => {
            setNotification({
                frame:true,
                title:'Are you sure you want to update this Entity Case',
                message: 'Confirm Changes to Entity Case',
                functionExist:true,
                functionData: saveEdit
            })
        }
    
// ==  HOOK useEffect ======================================
    // == LISTAGEM TIPOS DE ENTIDADES ==
        useEffect(() => {
            const data = async() =>{
                try {
                    const [response1, response2, response3, response4] = await Promise.all([
                        axios.get('http://getdata.local/api/entity',{
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }}),
                        axios.get('http://getdata.local/api/entity-type',{
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }}),
                        axios.get('http://getdata.local/api/entity-group',{
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }}),
                        axios.get('http://getdata.local/api/region',{
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }}),
                    ]);
                    if(response1.status==200){
                        setEntityList(response1.data.content)
                        // console.log(response1.data.content)
                    }
                    if(response2.status==200){
                        setTypeList(response2.data.content)
                    }
                    if(response3.status==200){
                        setGroupList(response3.data.content)
                    }
                    if(response4.status==200){
                        setRegion(response4.data.content)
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
            <h4>CASE ENTITIES</h4>
            <div className="full-form">
                {unlock(user, 'entities','list') &&
                    <div className="full-form-left">
                        <div className="full-form-left-container">
                            <h5>DETAILS</h5>
                            <div className="entity-area">
                                <div className="entity-area-row1">
                                    <div>
                                        <p>
                                            <select  onChange={(event) => handleSelect(event)} className="entity-area-main-select"> 
                                                <option key={0} value={Number(0)}>UPDATE ENTITY CASE</option>
                                                {entityList.map((item)=>(
                                                    <option 
                                                        key={item.id}
                                                            value = {item.id}
                                                            name = {item.name}
                                                            description = {item.description || ''}
                                                            code = {item.code || ''}
                                                            display = {item.display}
                                                            group = {item.entities_group_id || ''}
                                                            notes = {item.notes || ''}
                                                            type = {Number(item.entities_type_id)}
                                                            public_exposure_evidence_txt = {item.public_exposure_evidence || ''}
                                                            img = {item.img || ''}
                                                            regions={JSON.stringify(item.region_names)}
                                                        >
                                                            {item.name}
                                                            
                                                    </option>
                                                ))

                                                }
                                            </select>
                                        </p>
                                    </div>
                                    <div>
                                        <label>DISPLAY</label>
                                        <p className="entity-area-div-display">
                                            <label style={{marginRight:'10%'}}> 
                                                <input type='radio' 
                                                name='display' 
                                                value="name"
                                                onChange={(event)=>handleChange(event)} 
                                                checked={objEdit.display === 'name'}
                                                />
                                                NAME
                                            </label>
                                            <label style={{marginRight:'10%'}}> 
                                                <input type='radio' 
                                                name='display' 
                                                value="code" 
                                                onChange={(event)=>handleChange(event)}
                                                checked={objEdit.display === 'code'} 
                                                />
                                                CODE
                                            </label>
                                            <label>
                                                <input type='radio' 
                                                name='display' 
                                                value="both" 
                                                onChange={(event)=>handleChange(event)}
                                                checked={objEdit.display === 'both'} 
                                                />
                                                BOTH
                                            </label>
                                        </p>
                                    </div>
                                    <div>
                                        <label>NAME</label>
                                        <p>
                                            <input type='text' name='name' value={objEdit.name} onChange={(event)=>handleChange(event)} disabled={(objEdit.display==='code')?true:false}/>
                                        </p>
                                    </div>
                                    <div>
                                        <label>CODE</label>
                                        <p>
                                            <input type='text' name='code' value={objEdit.code} onChange={(event)=>handleChange(event)} disabled={(objEdit.display==='name')?true:false}/>
                                        </p>
                                    </div>
                                    <div>
                                        <label>DESCRIPTION</label>
                                        <p>
                                            <input type='text' name='description' value={objEdit.description} onChange={(event)=>handleChange(event)}/>
                                        </p>
                                    </div>
                                </div>
                                    <hr />
                                <div className="entity-area-row2">
                                    <div className="entity-area-div-type-group">
                                        <p>
                                            <label>TYPE</label><br/>
                                            <select name="type" value={objEdit.type} onChange={(event)=>handleChange(event)}>
                                                {typeList.map((item)=>(
                                                    <option 
                                                        key={item.id}
                                                        name='type'
                                                        value={item.id}
                                                        >
                                                        {item.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </p>
                                        <p>
                                            <label>GROUP</label><br/>
                                            <select name="group" value={objEdit.group} onChange={(event)=>handleChange(event)}>
                                                <option kay={Number(0)}>NO GROUP</option>
                                                {groupList.map((item)=>(
                                                    <option
                                                        key={item.id}
                                                        name='group'
                                                        value={item.id}
                                                        defaultValue={(item.id==objEdit.group)?true:false}
                                                        >
                                                        {item.name}
                                                        </option>
                                                ))}
                                            </select>
                                        </p>
                                    </div>
                                    <div className="entity-area-div-regions">
                                        <div>
                                            <label>INCLUDED REGIONS</label>
                                            {objEdit.regions && objEdit.regions.map((item)=>(
                                                <p key={item.id}><input type='checkbox' name='regions' value={item.id} defaultChecked onChange={(event) => handleRegion(event)}/>{item.name}</p>
                                            ))}
                                        </div>
                                        <div>
                                            <label>EXCLUDED REGIONS</label>
                                            {(objEdit.links && objEdit.id!== 0 ) && objEdit.links.map((item)=>(
                                                <p key={item.id}><input type='checkbox' name='links' value={item.id} onChange={(event) => handleRegion(event)}/>{item.name}</p>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label>ENTITY PHOTO</label>
                                        {(objEdit.img && showEditImg.img==='') && 
                                            <p>
                                            <img 
                                                src={`http://getdata.local/storage/${user.db_name}/entity/${objEdit.id}_img_.webp`}
                                                // alt={objEdit.name.replace(/\s+/g, '')} 
                                                style={{ width: '100px', height: '100px', objectFit: 'cover' , marginBottom: '0px'}} 
                                                
                                            />
                                            <button className="entity-update-img-button" onClick={() => handleImg("img")}>UPDATE</button>  
                                            </p>
                                        }
                                        {showEditImg.img && (
                                            <p>
                                                <img src={showEditImg.img} alt="Preview" 
                                                    style={{ width: '100px', height: '100px', objectFit: 'cover' , marginBottom: '0px'}} />
                                                <button className="entity-update-img-button" onClick={() => handleImg("img")}>UPDATE</button>  
                                            </p>
                                        )}          
                                    </div>
                                    <div>
                                        <label>PUBLIC EVIDENCE DESCRIPTION</label>
                                        <p>
                                            <textarea name="public_exposure_evidence_txt" value={objEdit.public_exposure_evidence_txt} className="entity-textarea-public-evidence" onChange={(event)=>handleChange(event)}></textarea>
                                        </p>
                                        
                                    </div>
                                    <div>
                                        <label htmlFor="">EVIDENCE PHOTO</label>    
                                        {(objEdit.public_exposure_evidence_txt && showEditImg.evdc==='') &&
                                            <p>
                                                <img 
                                                    src={`http://getdata.local/storage/${user.db_name}/entity/${objEdit.id}_evdc_.webp`}
                                                    // alt={objEdit.name.replace(/\s+/g, '')} 
                                                    style={{ width: '100px', height: '100px', objectFit: 'cover', marginBottom: '0px' }} 
                                                />
                                                <button className="entity-update-img-button" onClick={() => handleImg("evdc")}>UPDATE</button>  
                                            </p> 
                                        }  
                                        {showEditImg.evdc && (
                                            <p>
                                                <img src={showEditImg.evdc} alt="Preview" 
                                                    style={{ width: '100px', height: '100px', objectFit: 'cover' , marginBottom: '0px'}} />
                                                <button className="entity-update-img-button" onClick={() => handleImg("evdc")}>UPDATE</button>  
                                            </p>
                                        )}     
                                    </div>
                                    <div>
                                        <label>NOTES</label><br/>
                                        <p>
                                            <textarea name='notes' value={objEdit.notes} className="entity-textarea-notes" onChange={(event)=>handleChange(event)}></textarea>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="full-form-left-container">
                            <h5>ENTITIES</h5>
                                <table className="entityTable">
                                    <thead>
                                        <tr>
                                            <th>ID</th><th>NAME</th><th>DESCRIPTION</th><th>SHOW</th>
                                        </tr>
                                    </thead>
                                </table>
                                <div className="full-form-left-container-table-scroll">
                                    <table className="entityTable">
                                        <tbody>
                                        {entityList.map((item, indice)=>(
                                            <React.Fragment key={item.id}>
                                                <tr>
                                                    <td>{item.id}</td>
                                                    <td>{item.name}</td>
                                                    <td>{item.description}</td>
                                                    <td><button onClick={()=>handleShowAccess(item.id)}>{(showAccess==item.id)?'...LESS':'MORE'}</button></td>
                                                </tr>

                                                {(showAccess === item.id) && (
                                                    <React.Fragment key={indice}>
                                                        <tr>
                                                            <td colSpan="4">
                                                                <table className="full-form-left-container-row-details">
                                                                    <tbody>
                                                                        <tr>
                                                                            <td>
                                                                                <b>TYPE:</b> 
                                                                                    <label>{item.type.name}</label>&nbsp;&nbsp;&nbsp;&nbsp;
                                                                                <b>GROUP:</b> 
                                                                                    <label>{(item.group)? item.group.name : 'NO GROUP' }</label>
                                                                            </td>
                                                                        </tr>
                                                                        
                                                                        <tr>
                                                                            <td>
                                                                                <b>RELATED REGIONS:</b> 
                                                                                {item.region_names.map((val)=>(
                                                                                    <label key={val.id}>{val.name}</label>
                                                                                ))}
                                                                            </td>
                                                                        </tr>
                                                                        <tr>
                                                                            <td>
                                                                                <b>DISPLAY:</b> 
                                                                                    <label>{item.display}</label>&nbsp;&nbsp;&nbsp;&nbsp;
                                                                                <b>CODE:</b> 
                                                                                    <label>{item.code}</label>
                                                                            </td>
                                                                        </tr>
                                                                        <tr>
                                                                            <td>
                                                                                <b>NOTES:</b> 
                                                                                    <label>{item.notes}</label>
                                                                            </td>
                                                                        </tr>
                                                                        <tr>
                                                                            <td>
                                                                                <b>TOTAL OF OCCURRENCES IN WHICH THIS ENTITY WAS AN OFFENDER:</b> 
                                                                                    <label>{(item.offender_occurrences)?item.offender_occurrences:0}</label>
                                                                            </td>
                                                                        </tr>
                                                                        <tr>
                                                                            <td>
                                                                                <b>TOTAL OF OCCURRENCES IN WHICH THIS ENTITY WAS A VICTIM:</b> 
                                                                                    <label>{(item.victim_occurrences)?item.victim_occurrences:0}</label>
                                                                            </td>
                                                                        </tr>
                                                                        <tr>
                                                                            <td>
                                                                                <div className="photo-evidence-grid">
                                                                                    <div>
                                                                                        <b>PHOTO:</b> 
                                                                                        <label>{(item.img)? 'YES' : 'NO' }</label>
                                                                                        <br />
                                                                                        {item.img && 
                                                                                            <img 
                                                                                                src={`http://getdata.local/storage/${user.db_name}/entity/${item.id}_img_.webp`}
                                                                                                alt={item.name.replace(/\s+/g, '')}
                                                                                                
                                                                                            />
                                                                                        }
                                                                                    </div>
                                                                                    <div>
                                                                                        <b>PUBLIC EVIDENCE:</b> 
                                                                                        <label>{(item.public_exposure_evidence)? item.public_exposure_evidence : 'NO' }</label>
                                                                                        <br />
                                                                                        {item.public_exposure_evidence && 
                                                                                            <img 
                                                                                                src={`http://getdata.local/storage/${user.db_name}/entity/${item.id}_evdc_.webp`}
                                                                                                alt={item.name.replace(/\s+/g, '')} 
                                                                                            />
                                                                                        }
                                                                                    </div>
                                                                                    <div>

                                                                                    </div>
                                                                                </div>
                                                                            </td>
                                                                        </tr>
                                                                    </tbody>
                                                                </table>
                                                            </td>
                                                        </tr>
                                                    </React.Fragment>        
                                                )}
                                            </React.Fragment>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                        </div>
                    </div>
                }
                {!unlock(user, 'entities','list') &&
                    <div className="info-text unlocked">
                        YOUR CURRENT ACCESS LEVEL DOES NOT INCLUDE THIS FEATURE
                    </div>
                }
                {unlock(user, 'entities','list') &&
                    <div className="full-form-right">
                        <br />
                        <button type='button' className="btn-nav-active">LIST /EDIT</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newEntity')}>ADD NEW</button>
                        <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteEntity')}>DELETE</button>
                        <br/><hr/><br/>
                        <button className="tool-btn-save"  onClick={() => handleConfirm()}>CONFIRM</button>
                        <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                    </div>
                }
            </div> 
        </>     
    )
}