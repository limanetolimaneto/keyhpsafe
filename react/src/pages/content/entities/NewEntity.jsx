import { useState, useRef, useEffect  } from "react";
import { useContent } from "../../../context/ContentContext"
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";

export default function NewEntity(){
// == REACT HOOKS =================================== 
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();
    const fileInputRef = useRef(null);

// == OBJETOS =======================================
    // == OBJETO LISTA GRUPOS A SEREM LISTADOS NO SELECT ==
        const [group, setGroup] = useState([])

    // == OBJETO LISTA TYPOS A SEREM LISTADOS NO SELECT ==
        const [type, setType] = useState([])

    // == OBJETO ENTIDADES A SER ENVIADO NA REQUISICAO POST ==
        const [entity, setEntity] = useState({
            name:'',
            code:'',
            display:'name',
            description:'',
            notes:'',
            public_exposure_evidence_txt:'',      // usado para enviar ao servidor o texto referente a imagem carregada no input file 
            public_exposure_evidence_file:'',     // usado para exibir na tag img a imagem carregada no input file 
            public_exposure_evidence_file_obj:'', // usado para enviar ao servidor a imagem carregado no input file
            img:'',
            img_obj:'',
            group_id:0,
            type_id:1,
        })

// == FUNCOES ======================================
    // == ATUALIZA OBJETO TYPE ==
        const handleEntity = (event) => {
            const{name,value} = event.target
            setEntity((data)=>({
                ...data,
                [name]:value
            }))
        }
  
    // == ATUALIZA IMAGEM DO OBJETO entity.img PELO EVENTO handleImg == 
        const handleImg = (event) => {
            const file = event.target.files[0];
            if (file) {
                const url = URL.createObjectURL(file);  // Opção 1: Usando URL.createObjectURL (mais simples)
                setEntity((data) => ({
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
                    objKey = entity.img;
                    break;
                case 'public_exposure_evidence_file':
                    objKey = entity.public_exposure_evidence_file;
                    break;
                default:
                    break;
            }

            if (objKey) {
                URL.revokeObjectURL(objKey);
            }
            // Limpa o campo img no estado
            setEntity((data) => ({
                ...data,
                [key]: '',
            }));
        
            // Limpa o input file usando o ref
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }

    // == ENVIA A REQUISICAO post ==
        const saveEntity = async() => {
            const formData = new FormData();
            formData.append('entity', JSON.stringify({...entity, img_obj: undefined})); // Exclui o file do JSON
            formData.append('img_obj', entity.img_obj); 
            formData.append('public_exposure_evidence_file_obj', entity.public_exposure_evidence_file_obj); 
            try{
                const response = await axios.post('http://getdata.local/api/entity', formData, {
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
                    if(error.response){
                        setNotification({
                            frame:true,
                            title:error.response.data.message,
                            message:error.response.data.content
                        })
                    }else{
                        console.error('Error saving entity:', error.response.content);
                    }
            }
        }
    // == EXIBE ALERTA E CHAMA A FUNCAO saveType ==
        const handleConfirm = () => {
            // if(entity.name==''){
            //     setNotification({
            //         frame:true,
            //         title:'Error validating name field',
            //         message:'The name field is required.' 
            //     })
            // }else if(entity.display=='code' && entity.code==''){
            //     setNotification({
            //         frame:true,
            //         title:'Error validating code field',
            //         message:'Type the code or select display name.' 
            //     })
            // }else if(entity.public_exposure_evidence_file!=='' && entity.public_exposure_evidence_txt==''){
            //     setNotification({
            //         frame:true,
            //         title:'Error validating evidence description field',
            //         message:'Type the evidence description if you wish to save a file.' 
            //     })
            // }else{    
                setNotification({
                    frame:true,
                    title:'Confirm New Entity',
                    message: ``,
                    functionExist:true,
                    functionData: saveEntity
                })
            // };
    }
    useEffect(() => {
        const data = async() =>{
            try {
                const [response1, response2] = await Promise.all([
                    axios.get('http://getdata.local/api/entity-group',{
                        params: { db_name: user.db_name },
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }}),
                    axios.get('http://getdata.local/api/entity-type',{
                        params: { db_name: user.db_name },
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }}),
                ]);
                if(response1.status==200){
                    setGroup(response1.data.content)                    
                }
                if(response2.status==200){
                    setType(response2.data.content)                    
                }
            }catch(error){ 
                    console.error('Erro ao carregar dados:', error);
            } 
        };
        data();
    }, []);
    return(
        <>
            <h4>NEW ENTITY CASE</h4>
            <div className="full-form">
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        <h5>DETAILS</h5>
                        <div className="entity-group-new-cols-details">
                            <p>
                                <label>NAME</label><br />
                                <input type="text" 
                                    name='name' 
                                    value={entity.name}
                                    onChange={(event) => handleEntity(event)} 
                                />
                            </p>
                            <p>
                                <label>DESCRIPTION</label><br />
                                <input type="text" 
                                    name='description' 
                                    value={entity.description}
                                    onChange={(event) => handleEntity(event)} 
                                />
                            </p>
                            <p>
                                <label>NOTES</label><br />
                                <input type="text" 
                                    name='notes' 
                                    value={entity.notes}
                                    onChange={(event) => handleEntity(event)} 
                                />
                            </p>
                            
                        </div> 
                        
                    </div>
                    <div className="full-form-left-container">
                        <h5>FILIATION</h5>
                        <div className="entity-group-new-cols-protected">
                            <div>
                                <p>
                                    <label>TYPE</label>
                                    <select  name='type_id' onChange={(event) => handleEntity(event)}>
                                        {type.map((item)=>(
                                                    <option
                                                        key = {item.id}
                                                        name = 'type_id'
                                                        value = {item.id}
                                                        >
                                                        {item.name}
                                                    </option>
                                                )) }
                                    </select>
                                </p>
                            </div>
                            <div>
                                <p>
                                    <label>GROUP</label>
                                    <select  name='group_id' onChange={(event) => handleEntity(event)}>
                                                <option
                                                    name = 'group_id'
                                                    value = {Number(0)}
                                                    >
                                                    NO GROUP
                                                </option>
                                    {group.map((item)=>(
                                                <option
                                                    key = {item.id}
                                                    name = 'group_id'
                                                    value = {Number(item.id)}
                                                    >
                                                    {item.name}
                                                </option>
                                            )) }
                                    </select>
                                </p>
                            </div>
                            <div></div>
                        </div>
                    </div>
                    <div className="full-form-left-container">
                        <h5>PROTECTED</h5>
                        <div className="entity-group-new-cols-protected">
                            <div>
                                <p>     
                                    <label>DISPLAY</label>
                                    <select  name='display' onChange={(event) => handleEntity(event)}>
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
                                        value={entity.code}
                                        onChange={(event) => handleEntity(event)} 
                                    />
                                </p>
                            </div>
                            <div>
                                <p>
                                    <label>ENTITY IMAGE</label><br />
                                    {/* <label htmlFor="img" className="protected-group-file">UPLOAD</label> */}
                                    <input type="file"  accept="image/*" className="protected-group-file"
                                        name='img' 
                                        ref={fileInputRef}
                                        onChange={(event) => handleImg(event)} 
                                        id="img"
                                    /><br />
                                    {(entity.img!=='') && (
                                        <div className="protected-group-img-p">
                                            <img src={entity.img} alt="Preview" />
                                            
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
                                        value={entity.public_exposure_evidence_txt}
                                        onChange={(event) => handleEntity(event)} 
                                    /><br/>
                               
                                    <label>PUBLIC EVIDENCE FILE</label><br />
                                    {/* <label htmlFor="evdc" className="protected-group-file">UPLOAD</label> */}
                                    <input type="file" accept="image/*" className="protected-group-file"
                                        name='public_exposure_evidence_file' 
                                        ref={fileInputRef}
                                        onChange={(event) => handleImg(event)}
                                        id='evdc' 
                                    /><br/>
                                    {(entity.public_exposure_evidence_file!=='') && (
                                        <div className="protected-group-img-p">
                                            <img src={entity.public_exposure_evidence_file} alt="Preview" />
                                            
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
                <button type='button' className="btn-nav-inactive"  onClick={() => setMenu('entities')}>LIST /EDIT</button>
                <button type='button' className="btn-nav-active">ADD NEW</button>
                <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteEntity')}>DELETE</button>
                <br/><hr/><br/>
                <button className="tool-btn-save"  onClick={() => handleConfirm()}>CONFIRM</button>
                <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
            </div>
        </div> 
    </>     
    )
}