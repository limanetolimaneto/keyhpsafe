import { useState, useRef  } from "react";
import { useContent } from "../../../context/ContentContext"
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";

export default function NewEntityGroup(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();
    const fileInputRef = useRef(null);
    const fileInputRefEvidence = useRef(null);

// == OBJETOS =======================================
    // == OBJETO GRUPOS DE ENTIDADES A SER ENVIADO NA REQUISICAO POST ==
        const [group, setGroup] = useState({
            name:'',
            code:'',
            display:'name',
            description:'',
            notes:'',
            public_exposure_evidence_txt:'',
            public_exposure_evidence_file:'',
            public_exposure_evidence_file_obj:'',
            img:'',
            img_obj:'',
        })

// == FUNCOES ======================================
    // == ATUALIZA OBJETO TYPE ==
        const handleGroup = (event) => {
            const{name,value} = event.target
            setGroup((data)=>({
                ...data,
                [name]:value
            }))
        }
  
    // == ATUALIZA IMAGEM DO OBJETO group.img PELO EVENTO handleImg == 
        const handleImg = (event) => {
            const file = event.target.files[0];
            if (file) {
                const url = URL.createObjectURL(file);  // Opção 1: Usando URL.createObjectURL (mais simples)
                setGroup((data) => ({
                    ...data,
                    [event.target.name]:url,
                    [`${event.target.name}_obj`]:file,
                }));
            }
        }

    // == LIMPA IMAGEM CARREGADA NA TELA ==
        const handleClear = (key) => {
            let objKey = {};
            switch (key) {
                case 'img':
                    objKey = group.img;
                    break;
                case 'public_exposure_evidence_file':
                    objKey = group.public_exposure_evidence_file;
                    break;
                default:
                    break;
            }

            if (objKey) {
                URL.revokeObjectURL(objKey);
            }
            // Limpa o campo img no estado
            setGroup((data) => ({
                ...data,
                [key]: '',
            }));
        
            // Limpa o input file usando o ref
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }

    // == ENVIA A REQUISICAO post ==
        const saveGroup = async() => {
            const formData = new FormData();
            formData.append('group', JSON.stringify({...group, img_obj: undefined})); // Exclui o file do JSON
            formData.append('img_obj', group.img_obj); 
            formData.append('public_exposure_evidence_file_obj', group.public_exposure_evidence_file_obj); 
            try{
                const response = await axios.post('http://getdata.local/api/entity-group', formData, {
                    params: { db_name: user.db_name },
                    headers: { // "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    console.log(response.data)
                    // if(response.status==200){
                    //     setNotification({
                    //         frame:true,
                    //         title:response.data.message,
                    //         message:response.data.content
                    //     })
                    // }
            } catch (error) {
                    if(error.response.data.message){
                        setNotification({
                            frame:true,
                            title:error.response.data.message,
                            message:error.response.data.content
                        })
                    }else{
                        console.error('Error saving Group:', error);
                    }
            }
        }
    // == EXIBE ALERTA E CHAMA A FUNCAO saveType ==
        const handleConfirm = () => {
            if(group.name==''){
                setNotification({
                    frame:true,
                    title:'Error validating name field',
                    message:'The name field is required.' 
                })
            }else if(group.display=='code' && group.code==''){
                setNotification({
                    frame:true,
                    title:'Error validating code field',
                    message:'Type the code or select display name.' 
                })
            }else if(group.display=='both' && group.code==''){
                setNotification({
                    frame:true,
                    title:'Error validating code field',
                    message:'Type the code or select display name.' 
                })
            }else if(group.public_exposure_evidence_file!=='' && group.public_exposure_evidence_txt==''){
                setNotification({
                    frame:true,
                    title:'Error validating evidence description field',
                    message:'Type the evidence description if you wish to save a file.' 
                })
            }else{    
                setNotification({
                    frame:true,
                    title:'Confirm New Entity Group',
                    message: ``,
                    functionExist:true,
                    functionData: saveGroup
                })
            };
    }
   
    return(
        <>
            <h4>NEW ENTITY GROUP</h4>
            <div className="full-form">
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="entity-group-new-cols-details">
                            <p>
                                <label>NAME</label><br />
                                <input type="text" 
                                    name='name' 
                                    value={group.name}
                                    onChange={(event) => handleGroup(event)} 
                                />
                            </p>
                            <p>
                                <label>DESCRIPTION</label><br />
                                <input type="text" 
                                    name='description' 
                                    value={group.description}
                                    onChange={(event) => handleGroup(event)} 
                                />
                            </p>
                            <p>
                                <label>NOTES</label><br />
                                <input type="text" 
                                    name='notes' 
                                    value={group.notes}
                                    onChange={(event) => handleGroup(event)} 
                                />
                            </p>
                            
                        </div> 
                        
                    </div>
                    <div className="full-form-left-container">
                        <h5>PROTECTED</h5>
                        <div className="entity-group-new-cols-protected">
                            <div>
                                <p>     
                                    <label>DISPLAY</label>
                                    <select  name='display' onChange={(event) => handleGroup(event)}>
                                            <option
                                                name='display'
                                                value='name'
                                                >
                                                NAME
                                            </option>
                                            <option
                                                name='display'
                                                value='code'>
                                                CODE
                                            </option>
                                            <option
                                                name='display'
                                                value='both'>
                                                BOTH
                                            </option>
                                    </select>
                                   
                                </p>
                                
                                <p>
                                    <label>CODE</label><br />
                                    <input type="text" 
                                        name='code' 
                                        value={group.code}
                                        onChange={(event) => handleGroup(event)} 
                                    />
                                </p>
                            </div>
                            <div>
                                <p>
                                    <label>GROUP IMAGE</label><br />
                                    <input type="file" />
                                    <input 
                                        type="file"  
                                        accept="image/*" 
                                        className="protected-group-file"
                                        name='img' 
                                        ref={fileInputRef}
                                        onChange={(event) => handleImg(event)} 
                                    /><br />
                                    {(group.img!=='') && (
                                        <div className="protected-group-img-p">
                                            <img src={group.img} alt="Preview" />
                                            
                                            <button onClick={() => handleClear('img')}>REMOVE IMAGE</button>
                                        </div>
                                    )}
                                </p>
                            </div>
                            <div>
                                <p >
                                    <label>PUBLIC EVIDENCE DESCRIPTION</label><br />
                                    <input type="text"
                                        name='public_exposure_evidence_txt' 
                                        value={group.public_exposure_evidence_txt}
                                        onChange={(event) => handleGroup(event)} 
                                    /><br/>
                               
                                    <label>PUBLIC EVIDENCE FILE</label><br />
                                    <input type="file" accept="image/*" className="protected-group-file"
                                        name='public_exposure_evidence_file' 
                                        ref={fileInputRef}
                                        onChange={(event) => handleImg(event)} 
                                    /><br/>
                                     {(group.public_exposure_evidence_file!=='') && (
                                        <div className="protected-group-img-p">
                                            <img src={group.public_exposure_evidence_file} alt="Preview" />
                                            
                                            <button onClick={() => handleClear('public_exposure_evidence_file')}>REMOVE IMAGE</button>
                                        </div>
                                    )}
                                </p>
                            </div>
                            
                        </div> 
                        
                    </div>
                    
                </div>

            <div className="full-form-right">
                <br />
                <button type='button' className="btn-nav-inactive"  onClick={() => setMenu('entityGroup')}>LIST /EDIT</button>
                <button type='button' className="btn-nav-active">ADD NEW</button>
                <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteEntityGroup')}>DELETE</button>
                <br/><hr/><br/>
                <button className="tool-btn-save"  onClick={() => handleConfirm()}>CONFIRM</button>
                <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
            </div>
        </div> 
    </>     
    )
}