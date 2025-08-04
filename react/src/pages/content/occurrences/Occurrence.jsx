import { useContent } from "../../../context/ContentContext"
import { useState, useEffect } from "react";
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";
import { occUtil } from "../../../utils/occUtil";
import React from "react";
import { useRef } from "react";
import { unlock } from "../../../utils/unlockUtils";

export default function PreOccurrence(){
// == REACT HOOKS =================================== 
    const {setNotification, setMenu, setPop,setPreImported, preImported, ent} = useContent();
    const{setUser, user, token} = useAuth();

// == GERENCIA COMPONENTE POPUP -> 1.PREOCORRENCIA - 2.ZONA - 3.ENTITITY CASE == //   
    const handlePopClick = (nameFrame) => {
        if(nameFrame=='areaSelector'){
            setPop({
                frame: true,
                name: nameFrame,
                areaSelector:user.region.zones,
                regionCenterLat: user.region.latitude,
                regionCenterLon: user.region.longitude,
                occ:occ,
                setOcc:setOcc
            });    
        }else{
            setPop({
                frame: true,
                name: nameFrame
            });
        }        
    };

// ============================================================================ //
// ========================= GALERIA DE IMAGENS =============================== //
    // == OBJETO PARA GERENCIAR IMAGENS
        const [img, setImg] = useState([])
        
    // == EXIBE IMAGEM DO ARQUIVO CARREGADO PELO INPUT FILE == //
        const handleImg = (event) => {
            const file = event.target.files[0];
            if (!file || !file.type.startsWith("image/")) return;
            setImg(prev => [...prev, file]);
            setOcc(prev => ({
                ...prev,
                media: [...prev.media, file]
            }));
            event.target.value = null;
        };

    // == REMOVE IMAGEM EXIBIDA
        const removeImg = (indexToRemove) => {
            setImg(images => images.filter((_, i) => i !== indexToRemove));
            setOcc(data => ({
                ...data,
                media: data.media.filter((_, index) => index !== indexToRemove)
            }));
        };

// ========================= GALERIA DE IMAGENS =============================== //
// ============================================================================ //


// ============================================================================ //
// ===================== LISTAGEM DE CATEGORIAS E INCIDENTS =================== //
    // == OBJETO USADO PARA LISTAGEM DE CATEGORIAS ==
        const [cat, setCat] = useState([]);
    
    // == OBJETO USADO PARA LISTAR OS INCIDENTS NO SELECT 
        const[incidentList, setIncidentList] = useState([])    

    // == CARREGA O OBJETO incidentList    
        const setIncident = async(selectedId) => {
            const filters = {
                category_id:selectedId
            }
            try{
                const response = await axios.get('http://getdata.local/api/incident/search',{
                        params: { db_name: user.db_name, filter:filters},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }})
                // console.log(response.data)
                if(response.status=200){
                    setIncidentList(response.data.content)
                }
            }catch(error){
                console.error('Error Listing incidents:', error)
            }
        }
// ===================== LISTAGEM DE CATEGORIAS E INCIDENTS =================== //
// ============================================================================ //


// == OBJETOS ================================================================= //
    // == OBJETO ENVIA OCORRENCIA A SER SALVA NO BANCO
        const [occ, setOcc] = useState({
            category: '',
            incident: '',
            pre_occurrence_id: '',
            date:'',
            time: '',
            location: '',
            landmark: '',
            zone: [],
            description: '',
            notes: '',
            extranotes: '',
            victim:0,
            injured:0,
            deceased:0,
            offender:0,
            entity: [],
            media: [],
            chosenLocation:false,
            chosenLandmark:false,
        })
    // == O ESTADO DO OBJETO BTN E USADO PARA GERENCIAR MUDANCAS ENTRE TELAS DE INSERCAO E PESQUISA 
    // == ESTADO INICIAL PADRAO DA TELA DE LISTAGEM DE OCORRENCIAS 
        const [btn, setBtn] = useState({
            search: true,
            save: false,
            list: false,
            create: true,
        })  

    // == OBJETO USADO PARA EXIBICAO DE ABAS ==
        const [abaAtiva, setAbaAtiva] = useState("tab1");

    // == ESTADO USADO PARA EXIBIR/ESCONDER LINHA EXTRA DA TABELA ==
        const [show, setShow] = useState(0);

    // == ESTADO USADO PARA EXIBIR/ESCONDER FILTROS EXTRAS DE LISTAGEM DE OCORRENCIAS == //
        const [moreFilter, setMoreFilter] = useState(false);




    // ======================================================================================================================== //
    // == OBJETO USADO PARA MANIPULAR FILTROS DE PESSOAS ENVOLVIDAS = victims - offenders - injured - deceased
        const [involved, setInvolved] = useState(0)  // 0 (zero) => Todas as ocorrencias
                                                     // 1 (um)   => Apenas ocorrencias com uma das classes de pessoas envolvidas 
                                                     //          => permite enviar quantidade como parametro de pesquisa (query)    
        const [numbersPersons, setNumbersPersons] = useState(false)

        const handleInvolved = (event) => {
            setNumbersPersons(!numbersPersons)==true
            const vic = document.getElementById("vic-lb-ipt")
            const off = document.getElementById("off-lb-ipt")
            const inj = document.getElementById("inj-lb-ipt")
            const dec = document.getElementById("dec-lb-ipt")
            if(event.target.value==0){
                setFilters((data)=>({
                    ...data, 
                        victim:0,
                        offender:0,
                        injured:0,
                        deceased:0,
                        involved:'all',
                }))
                vic.disabled = true
                off.disabled = true
                inj.disabled = true
                dec.disabled = true
            }else{
                    setFilters((data)=>({
                    ...data, 
                        victim:0,
                        offender:0,
                        injured:0,
                        deceased:0,
                        involved:'filtered',
                }))
                vic.disabled = false
                off.disabled = false
                inj.disabled = false
                dec.disabled = false

            }
        }   

        const handlePersons = (event) => {
            const name = event.target.name;
            const numbers = event.target.value.replace(/[^0-9*]/g, ''); // <-- permite números e '*'
            setFilters((data) => ({
                ...data,
                [name]: numbers
            }));
        };


        const handleCodeParticipation = (code) => {
            switch (code) {
                case '1':
                    return 'Offender'
                    break;
                case '2':
                    return 'Victim'
                    break;
                case '3':
                    return 'Insuficiet Information'
                    break;
                default:
                    break;
            }
        }
    // ======================================================================================================================== //
    // ======================================================================================================================== //

    // ======================================================================================================================== //
    // OBJETO USADO PARA MANIPULAR FILTROS DE ENTIDADES DE CASO  
        const [entt, setEntt] = useState([]);

    // ======================================================================================================================== //


// == FUNCOES ================================================================= //
    // == ATUALIZA ESTADO DE show ==
        const handleShow = (id) => {
            if(show==id){
                setShow(0)    
            }else{
                setShow(id)
            }
        } 

   
// =========================================================================== //
// == GERENCIAMENTO DE BOTOES ================================================ //
    // == CONSTANTES TODAY E NOW USADAS PARA RESETAR VALOR DOS INPUTS DATE E TIME
        const yesterday = "2019-01-01";
        const today = new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD'
        const now = new Date().toLocaleTimeString('en-US', { hour12: false, timeStyle: "short" });
    // == 1 TELA EXIBIDA AO ACESSAR MENU DATA MANAGE
        const handleList = () => {
            setBtn({
                search: true,
                save: false,
                list: false,
                create: true,
            })    
        }  

    // == 2 TELA EXIBIDA AO CLICAR NO BOTAO CREATE
    // == ATUALIZA O ESTADOS DOS OBJETOS = occ - preImported - btn - list - show
        const handleCreate = () => {   
            setOcc({
                date: today,
                time: now,
                location: '',
                landmark: '',
                zone:[],
                description: '',
                notes:'',
                extranotes:'',
                category:'',
                incident:'',
                media: [],
                entity: [],
                victim:0,
                injured:0,
                deceased:0,
                offender:0,
                chosenLocation:false,
                chosenLandmark:false,
            })
            setBtn({
                search: false,
                save: true,
                list: true,
                create: false,
            })    
            setList([]);        // GUARDA EM SEU ESTADO AS OCORRENCIAS RETORNADAS PELA REQUISICAO GET 'api/occurrence/search'
            setShow(0);         // EXIBE/ESCONDE LINHA EXTRA DA TABELA (LISTA DE OCORRENCIAS)
            setPreImported({
                id:'',
                date:'',
                time:'',
                location:'',
                landmark:'',
                media:'',
                description:''
            });
            setMoreFilter(false) // TORNA INISIVEL A DIV QUE EXIBE FILTROS EXTRAS CASO ESTEJA VISIVEL
        }  

    // == 3 RESULTADO DA PESQUISA (BOTAO SEARCH)
        const [list, setList] = useState([])
        const [filters, setFilters] = useState({
            from: yesterday,
            to: today,
            timefrom: '00:00',
            timeto: '23:59',
            location:'',
            cat:'0',
            inc:'0',
            victim:0,
            offender:0,
            deceased:0,
            injured:0,
            involved:'all',
            ent:'0',
            username: '',
            media: "all",
            withOccurrence: false,
            chosenLocation:false,
        });
        // == FUNCAO SETA VALORES PADROES PAR OS FILTROS DE OCORRENCIAS == //
            const handleReset = () => {
                setFilters({
                    from: yesterday,
                    to: today,
                    timefrom: '00:00',
                    timeto: '23:59',
                    location:'',
                    cat:'0',
                    inc:'0',
                    victim:0,
                    offender:0,
                    deceased:0,
                    injured:0,
                    involved:'all',
                    ent:'0',
                    username: "",
                    media: "all",
                    withOccurrence: false,
                    chosenLocation:false,
                })
                setList([])
            }
        const handleFilter = (e) => {
            const { name, value, type, checked } = e.target;
            setFilters((prev) => ({
                ...prev,
                [name]: type === "checkbox" ? checked : value,
            }));
        };
        const handleSearch = async() => {
            // console.log(filters)
            try{
                const response = await axios.get('http://getdata.local/api/occurrence/search', {
                    params: { db_name: user.db_name, filter: filters },
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    // console.log(response.data)
                    if(response.status==200){
                        setList(response.data.content)
                    }
            } catch (error) {
                    if(error.response){
                        setNotification({
                            frame:true,
                            title:error.response.data.message,
                            message:error.response.data.content
                        })
                    }else{
                        console.error('Error :', error.response.content);
                    }
            }
        }  
    
    // == 4.1 FAZ A REQUISICAO POST
        const saveOcc = async() => {
            // console.log(occ)
            const formData = new FormData();
            occ.media.forEach((file, index) => {
                formData.append(`media[]`, file);
            });
            formData.append('data', JSON.stringify({ ...occ, media: undefined }));
            // console.log(formData)
            try {
                const response = await axios.post('http://getdata.local/api/occurrence',formData,{
                params: { db_name: user.db_name },
                headers: {"Authorization": `Bearer ${token}`}
                })
                console.log(response.data)
                // if(response.status==200){
                //         setNotification({
                //             frame:true,
                //             title: response.data.message,
                //             message: response.data.content
                //         })
                // }
            }catch (error) {
                    if(error.response){
                        setNotification({
                            frame:true,
                            title:error.response.data.message,
                            message:error.response.data.content
                        })
                    }else{
                        console.error('Error creating pre occurrence:', error);
                    }
            }
           
        } 

    // == 4.2 (BOTAO SAVE) -> CHAMA A REQUISICAO POST 
        const handleSave = () => {
            // console.log('ocorrencia',occ)
            // console.log('imagem',img)
            // if(occUtil(occ,setNotification)){
                setNotification({
                    frame:true,
                    title:'Are you Sure you want to save a new Occurrence?',
                    message: 'Confirm New Occurrence',
                    functionExist:true,
                    functionData: saveOcc
                })
            // }
        }

// ===================================================================== //
// == GERENCIA OS BOTOES CLICADOS SEARCH - LIST - CREATE - SAVE - CANCEL // 
    const handleBtn = (cmd) => {
        switch (cmd) {
            case 'search':
                handleSearch()
                break;
            case 'list':
                handleList()
                break;
            case 'create':
                handleCreate()
                break;
            case 'save':
                handleSave()
                break;
            default:
                break;
        }
    }

    // == RECEBE EVENTO DE MUDANCA DOS INPUTS E ATUALIZA OBJETO pre == //
        const handleChange = (event) => {
            setOcc((data)=>({
                ...data,
                [event.target.name]:event.target.value
            }))
        }

    // == VERIFICA SE A SOMA DE DECEASED E INJURED E IGUAL AO TOTAL DE VITIMAS == //
        const victimQuantity = () => {
            const total = +occ.injured + +occ.deceased
            setOcc((data)=>({
                ...data,
                    victim: total
            }))            
        }
    
    // == ATUAIZA O OBJETO occ SEMPRE QUE A PRE OCORRENCIA IMPORTADA FOR REMOVIDA  
        const handleRemove = () => {
            setOcc((data)=>({
                ...data,
                    pre_occurrence_id:'',
                    date:new Date().toISOString().slice(0, 10),
                    time:new Date().toLocaleTimeString('en-US', { hour12: false, timeStyle: "short" }),
                    location:'',
                    landmark:'',
                    media:'',
                    description:''
            }))
            setPreImported({
                id:'',
                date:'',
                time:'',
                user:'',
                location:'',
                landmark:'',
                media:'',
                description:''
            })
        }


    // == AUTO COMPLETE DOS CAMPOS location e landmark == //  
    // == MODO CREATE
        const [street, setStreet] = useState([]) 
        const [sugestion, setSugestion] = useState([])
        const handleChangeGeo = (event) => {
            setOcc((data)=>({
                ...data,
                [event.target.name]:event.target.value
            }))
        }
        const handleChoose = (field, value, chave, origem) => {
            if(origem=='occ'){
                setOcc((data)=>({
                    ...data, 
                    [field]: value,
                    [chave]: true,
                }))
            }else{
                setFilters((data)=>({
                    ...data, 
                    [field]: value,
                    [chave]: true,
                }))
            }
            setSugestion([])
        }
        useEffect(() => {
            if(occ.location==""){
                setOcc((data)=>({...data, chosenLocation: false}))
                setSugestion([])
            }else if(occ.location!=="" && occ.chosenLocation==false){
                const item = street.filter(item => item.toLowerCase().includes(occ.location.toLowerCase()))
                setSugestion(item.slice(0,6))
            }
        },[occ.location])

        useEffect(() => {
            if(occ.landmark==""){
                setOcc((data)=>({...data, chosenLandmark: false}))
                setSugestion([])
            }else if(occ.landmark!=="" && occ.chosenLandmark==false){
                const item = street.filter(item => item.toLowerCase().includes(occ.landmark.toLowerCase()))
                setSugestion(item.slice(0,6))
            }
        },[occ.landmark])
        useEffect(() => {
                fetch('/streets.json')
                .then(res => res.json())
                .then(dados => setStreet(dados))
        },[])
    // == MODO SEARCH
        useEffect(() => {
            if(filters.location==""){
                setFilters((data)=>({...data, chosenLocation: false}))
                setSugestion([])
            }else if(filters.location!=="" && filters.chosenLocation==false){
                const item = street.filter(item => item.toLowerCase().includes(filters.location.toLowerCase()))
                setSugestion(item.slice(0,6))
            }
        },[filters.location])
        
        const handleBlur = () => {
            setSugestion([])
        }
    // == navegacao entre itens
        const [focusedIndex, setFocusedIndex] = useState(-1);
        const itemsRef = useRef([]);
        const handleKeyDown = (e,campo,campoTrue,guia) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setFocusedIndex((prev) => Math.min(prev + 1, sugestion.length - 1));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setFocusedIndex((prev) => Math.max(prev - 1, 0));
            } else if (e.key === 'Enter' && focusedIndex >= 0) {
                e.preventDefault();
                const item = sugestion[focusedIndex];
                handleChoose(campo, item, campoTrue, guia);
            }
        };

    // == AUTO COMPLETE DOS CAMPOS location e landmark == //  

    

// == useEffect =====================================================        
    // == 1 CARREGA A LISTA DE CATEGORIAS NO OBJETO cat
    useEffect(()=>{
        const data = async() => {
            try{
                const response = await axios.get('http://getdata.local/api/category',{
                    params: { db_name: user.db_name},
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    // console.log(response.data.content)
                    if(response.status=200){
                        setCat(response.data.content)
                    }
            }catch(error){
                console.error('Error Listing categories:', error)
            }
        }
        data()
    },[btn])

    // == 2 ATUALIZADO O ESTADO DE occ COM OS DADOS DA PRE OCORRENCIA
    useEffect(()=>{
        setOcc((data)=>({
            ...data,
                pre_occurrence_id:preImported.id,
                date:(preImported.date!=='')?preImported.date:new Date().toISOString().slice(0, 10),
                time:(preImported.time!=='')?preImported.time:new Date().toLocaleTimeString('en-US', { hour12: false, timeStyle: "short" }),
                location:preImported.location,
                landmark:preImported.landmark,
                description:preImported.description,
        }))
        if(preImported.media!=='' && preImported.media!==null ){
            const arrayImg = JSON.parse(preImported.media);
            arrayImg.map((item)=>{
                setImg(prev => [...prev, `http://getdata.local/storage/${user.db_name}/preoccurrence/${item}`]);    
                setOcc((data)=>({...data, media:arrayImg}))
            })
        }
        
    },[preImported])

    // == ATUALIZA O ESTADO DE OCC => occ.entity (GATILHO = ENTITY)
    useEffect(()=>{
        setOcc((data)=>({...data, entity:ent}))
    },[ent])

    // == ATUALIZA APENAS A PROPRIEDADE inc DO OBJETO filter
    // == SELECT INCIDENTE OBEDECE SELECT CATEGORIA
    useEffect(()=>{
        const data = async() => {
            try{
                const filtersCat = {
                    category_id:null
                };
                if(filters.cat!==0){
                    filtersCat.category_id = filters.cat  
                }
                const response = await axios.get('http://getdata.local/api/incident/search',{
                    params: { db_name: user.db_name, filter:filtersCat},
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                if(response.status=200){
                    setIncidentList(response.data.content)
                    setFilters((data)=>({...data, inc:0}))   
                    const incidentElement = document.getElementById("inc-slct-search")
                    incidentElement.value = 0
                }
            }catch(error){
                console.error('Error Listing categories:', error)
            }
        }
        data()
    },[filters.cat])

    // == CARREGA A LISTA DE ENTIDADES DE CASO PARA LISTAR NO SELECT DO MODO SEARCH
    useEffect(()=>{
        const data = async() => {
            try{
                const response = await axios.get('http://getdata.local/api/entity',{
                    params: { db_name: user.db_name},
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                if(response.status=200){
                    setEntt(response.data.content)
                }
            }catch(error){
                console.error('Error Listing Entity Cases:', error)
            }
        }
        data()
    },[])

    

   
    // == STYLES =====================
        const statusMediaPanel = {
            display: 'flex',
            justifyContent: 'space-evenly'
        }

    return(
        <>
            <h4>OCCURRENCE MANAGEMENT</h4>
            <div className="full-form">

                <div className="full-form-left">
                    <div className="full-form-left-container">
                        {/* TOPO -> MODO LIST */}
                            {btn.search && 
                                <>
                                    <h5 className="pre-occ-horizontal">OCCURRENCE - LIST</h5>
                                    <div className="occ-filters">
                                        <fieldset>
                                            <legend>Date</legend>
                                            <div className="filter-group">
                                            <label>From:</label>
                                            <input type="date" name="from" value={filters.from} onChange={handleFilter} />
                                            <label>To:</label>
                                            <input type="date" name="to" value={filters.to} onChange={handleFilter} />
                                            </div>
                                        </fieldset>

                                        <fieldset>
                                            <legend>Time</legend>
                                            <div className="filter-group">
                                            <label>From:</label>
                                            <input type="time" name="timefrom" value={filters.timefrom} onChange={handleFilter} />
                                            <label>To:</label>
                                            <input type="time" name="timeto" value={filters.timeto} onChange={handleFilter} />
                                            </div>
                                        </fieldset>

                                        <fieldset>
                                            <legend>Location</legend>
                                            <div className="filter-group">
                                                <input 
                                                    type="text" 
                                                    name='location' 
                                                    value={filters.location}  
                                                    onChange={handleFilter}
                                                    onKeyDown={(e) => handleKeyDown(e,'location','chosenLocation', 'filter')}
                                                />
                                                {(filters.location!=="" && filters.chosenLocation==false) && 
                                                    <ul className="ul-item-sugestion">
                                                        {sugestion.map((item, index) => (
                                                            <li
                                                                key={item.id}
                                                                ref={(el) => (itemsRef.current[index] = el)}
                                                                tabIndex={0}
                                                                onBlur={handleBlur}
                                                                onClick={() => handleChoose('location', item, 'chosenLocation','filter')}
                                                                className={focusedIndex === index ? 'focused' : ''}
                                                            >
                                                                {item}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                }
                                            </div>
                                        </fieldset>

                                    
                                        <fieldset style={statusMediaPanel}>
                                            <legend>Media</legend>
                                            <label>
                                            <input type="radio" name="media" value="with" onChange={handleFilter} /> With Media
                                            </label>
                                            <label>
                                            <input type="radio" name="media" value="without" onChange={handleFilter} /> Without Media
                                            </label>
                                            <label>
                                            <input type="radio" name="media" value="all" defaultChecked onChange={handleFilter} /> All
                                            </label>
                                        </fieldset>

                                
                                        <fieldset>
                                            <legend>Filters</legend>
                                            <button onClick={() => setMoreFilter(!moreFilter)}>{moreFilter?' LESS ':' MORE '}FILTERS</button>
                                        </fieldset>
                                        <button onClick={() => handleReset()}>RESET</button>
                                    </div>
                                </>
                            }
                    
                        {/* MODO CREATE */}
                        {btn.save && 
                            <>
                                <h5 className="pre-occ-horizontal">OCCURRENCE - CREATE</h5>                                    
                                <input
                                    type="radio"
                                    name="tab"
                                    id="tab1"
                                    checked={abaAtiva === "tab1"}
                                    className="aba-radio"
                                    onChange={() => setAbaAtiva("tab1")}
                                />
                                <label htmlFor="tab1" className="aba">PAGE 1</label>

                                <input
                                    type="radio"
                                    name="tab"
                                    id="tab2"
                                    checked={abaAtiva === "tab2"}
                                    className="aba-radio"
                                    onChange={() => setAbaAtiva("tab2")}
                                />
                                <label htmlFor="tab2" className="aba">PAGE 2</label>

                                {abaAtiva === "tab1" && 
                                    <div className="aba-div">
                                        <div className="aba-div-partial"></div>
                                        <div className="pre-occ-new_1">
                                            <fieldset className="occ-div-btn">
                                                <p className="showPreImported">
                                                    {preImported.id !== '' && 
                                                        <>
                                                            <label><b>ID</b>&nbsp;&nbsp;{preImported.id}</label> 
                                                            <label><b>DESCRIPTION</b>&nbsp;&nbsp;{preImported.description}</label> 
                                                            <button className="remove-pre-occ" onClick={()=>handleRemove()}>REMOVE PRE OCC</button>
                                                        </>
                                                    }
                                                    <button className="bt-occ-screen" onClick={() => handlePopClick('importPreOccurrence')}>IMPORT PRE OCCURRENCE</button>
                                                </p>
                                            </fieldset>
                                        </div>
                                        <hr />
                                        <div className="pre-occ-new">
                                            <fieldset>
                                                <legend>DATE</legend>
                                                    <div className="filter-group">
                                                        <input type="date" name='date' value={occ.date} onChange={(event)=>handleChange(event)}/>
                                                    </div>
                                            </fieldset>
                                            <fieldset>
                                                <legend>TIME</legend>
                                                    <div className="filter-group">
                                                        <input type="time" name='time' value={occ.time} onChange={(event)=>handleChange(event)}/>
                                                    </div>
                                            </fieldset>
                                            <fieldset>
                                                <legend>LOCATION</legend> 
                                                    <div className="filter-group">
                                                        {/* <input type="text" name='location' value={occ.location} onChange={(event)=> handleChange(event)}/> */}
                                                        <input 
                                                            type="text" 
                                                            name='location' 
                                                            value={occ.location} 
                                                            onChange={(event)=> handleChangeGeo(event)}
                                                            onKeyDown={(e) => handleKeyDown(e,'location','chosenLocation','occ')}
                                                        /> 
                                                        {(occ.location!=="" && occ.chosenLocation==false) && 
                                                            <ul className="ul-item-sugestion">
                                                                {sugestion.map((item, index) => (
                                                                    <li 
                                                                        key={item.id}
                                                                        ref={(el) => (itemsRef.current[index] = el)}
                                                                        tabIndex={0}
                                                                        onBlur={handleBlur}
                                                                        onClick={() => handleChoose('location', item, 'chosenLocation','occ')}
                                                                        className={focusedIndex === index ? 'focused' : ''}
                                                                    >
                                                                        {item}
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        }
                                                    </div>
                                            </fieldset>
                                            <fieldset>
                                                <legend>LANDMARK</legend>
                                                    <div className="filter-group">
                                                        <input 
                                                            type="text" 
                                                            name='landmark' 
                                                            value={occ.landmark} 
                                                            onChange={(event)=> handleChangeGeo(event)}
                                                            onKeyDown={(e) => handleKeyDown(e,'landmark','chosenLandmark','occ')}
                                                        />
                                                        {(occ.landmark!=="" && occ.chosenLandmark==false) && 
                                                            <ul className="ul-item-sugestion">
                                                                {sugestion.map((item,index)=>(
                                                                    <li 
                                                                        key={item.id}
                                                                        ref={(el) => (itemsRef.current[index] = el)}
                                                                        tabIndex={0}
                                                                        onBlur={handleBlur}
                                                                        onClick={() => handleChoose('landmark',item, 'chosenLandmark', 'occ')}
                                                                        className={focusedIndex === index ? 'focused' : ''}
                                                                    >
                                                                    {item}
                                                                </li>
                                                                ))}
                                                            </ul>
                                                        }
                                                    </div>
                                            </fieldset>
                                        </div>
                                        <div className="occ-new_2">
                                            <fieldset>
                                                <legend>ZONE ON MAP</legend>
                                                    <div className="filter-group">
                                                        <button className="bt-occ-screen" onClick={() => handlePopClick('areaSelector')}>
                                                            {(occ.zone!=='') && 
                                                                occ.zone
                                                            }
                                                            {(occ.zone=='') && 
                                                                <>&nbsp;</>
                                                            }
                                                        </button>
                                                    </div>
                                            </fieldset>
                                            <fieldset>
                                                <legend>DESCRIPTION</legend>
                                                    <div className="filter-group">
                                                        <input type="text" name='description' value={occ.description} onChange={(event)=> handleChange(event)}/>
                                                    </div>
                                            </fieldset>
                                        </div>
                                        <hr />
                                        <div className="occ-new_3">
                                            <fieldset>
                                                <legend>NOTES</legend>
                                                    <input type="text" name='notes' value={occ.notes} onChange={(event)=> handleChange(event)}/>
                                            </fieldset>
                                        </div>
                                        <div className="occ-new_1">
                                            <fieldset>
                                                <legend>&nbsp;</legend>
                                                <div className="filter-group">
                                                    <select
                                                        className="occ-slct"
                                                        value={occ.category || ''}
                                                        onChange={(e) => {
                                                            const selectedId = e.target.value;
                                                            setOcc(prev => ({ ...prev, category: selectedId }));
                                                            setIncident(selectedId)
                                                        }}
                                                        >
                                                        <option value="">SELECT A CATEGORY</option>
                                                        {cat.map((categoria) => (
                                                            <option key={categoria.id} value={categoria.id}>
                                                            {categoria.name}
                                                            </option>
                                                        ))}
                                                    </select>

                                                </div>
                                            </fieldset>
                                            <fieldset>
                                                <legend>&nbsp;</legend>
                                                <select
                                                        className="occ-slct"
                                                        value={occ.incident || ''}
                                                        onChange={(e) => {
                                                            const selectedId = e.target.value;
                                                            setOcc(prev => ({ ...prev, incident: selectedId }));
                                                        }}
                                                        >
                                                        <option value="">SELECT AN INCIDENT</option>
                                                        {incidentList.map((item) => (
                                                            <option key={item.id} value={item.id}>
                                                            {item.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                            </fieldset>
                                            <fieldset>
                                                <legend>EXTRA NOTES</legend>
                                                <input type="text" name='extranotes' value={occ.extranotes} onChange={(event)=> handleChange(event)}/>
                                            </fieldset>
                                        </div>
                                        <br />
                                    </div>
                                }
                                {abaAtiva === "tab2" && 
                                    <div className="aba-div">
                                        <div className="aba-div-partial-2"></div>
                                        <br />
                                        <div className="occ-new_4">
                                            <div className="victims-div">                                           
                                                
                                                <fieldset >
                                                    <legend>
                                                        INJURED
                                                    </legend>
                                                        <input
                                                            type="text"
                                                            name="injured"
                                                            value={occ.injured}
                                                            onBlur={()=>victimQuantity()}
                                                            onChange={(e) => {
                                                                const onlyNums = e.target.value.replace(/[^0-9]/g, '');
                                                                setOcc({ ...occ, injured: onlyNums });
                                                            }}
                                                            />
                                                </fieldset>
                                                <fieldset >
                                                    <legend>
                                                        DECEASED
                                                    </legend>
                                                        <input
                                                            type="text"
                                                            name="deceased"
                                                            value={occ.deceased}
                                                            onBlur={()=>victimQuantity()}
                                                            onChange={(e) => {
                                                                const onlyNums = e.target.value.replace(/[^0-9]/g, '');
                                                                setOcc({ ...occ, deceased: onlyNums });
                                                            }}
                                                            />
                                                </fieldset>
                                                <fieldset >
                                                    <legend>
                                                        VICTIMS                                           
                                                    </legend>
                                                        <input
                                                            type="text"
                                                            name="victim"
                                                            value={occ.victim}
                                                            disabled/>
                                                </fieldset>
                                            </div>
                                            <div className="offenders-div">
                                                <fieldset>
                                                    <legend>
                                                        OFFENDERS
                                                    </legend>
                                                        <input
                                                            type="text"
                                                            name="offender"
                                                            value={occ.offender}
                                                            onChange={(e) => {
                                                                const onlyNums = e.target.value.replace(/[^0-9]/g, '');
                                                                setOcc({ ...occ, offender: onlyNums });
                                                            }}
                                                            />
                                                </fieldset>
                                            </div>
                                        </div>
                                        <hr />
                                        <div className="occ-new_3">
                                            <fieldset>
                                                <legend>
                                                    <button className="bt-occ-screen" 
                                                        onClick={()=>handlePopClick('entityCase')}
                                                        >
                                                            INSERT ENTITY CASE
                                                    </button>
                                                {(ent.length>0) && 

                                                    ent.map((item)=>(
                                                        <label key={item.id}>&nbsp;&nbsp;&nbsp;&nbsp;{item.name}</label>
                                                    ))
                                                }
                                                </legend>
                                            </fieldset>
                                        </div>
                                        
                                        <hr />
                                        <div className="pre-occ-new_1">
                                            <fieldset>
                                                <button className="bt-occ-screen">
                                                    <label className="bt-occ-screen" htmlFor="add-media-file">ADD MEDIA FILE</label>
                                                <input type="file"  accept="image/*" id="add-media-file" onChange={(event) => handleImg(event) }/>
                                                </button>
                                            </fieldset>
                                        </div>

                                        <div className="pre-occ-new_1">
                                            <fieldset>
                                                <div className="image-gallery_2">
                                                    {img.map((image, index) => {
                                                        const imageUrl = typeof image === 'string' ? image : URL.createObjectURL(image);
                                                        return (
                                                            <div key={index} className="image-preview_2">
                                                                <img src={imageUrl} alt={`Imagem ${index + 1}`} />
                                                                <button type="button" onClick={() => removeImg(index)}>Remove</button>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </fieldset>
                                        </div>
                                    </div>
                                }
                            </>
                        }
                        
                    
                    </div>



                    <div className={moreFilter? 'occ-more-filters-block' : 'occ-more-filters'}>
                        <div className="full-form-left-container">
                            <div className="occ-filters">                           
                                <fieldset style={statusMediaPanel}>
                                    <legend>Category</legend>
                                    <div className="filter-group">
                                        <select
                                            className="occ-slct"
                                            name='cat'
                                            onChange={handleFilter}
                                            >
                                            <option value='0'>ALL</option>
                                            {cat.map((categoria) => (
                                                <option 
                                                    key={categoria.id} 
                                                    value={categoria.id}
                                                >
                                                    {categoria.name}
                                                </option>
                                            ))}
                                        </select>

                                    </div>
                                    
                                </fieldset>
                                <fieldset style={statusMediaPanel}>
                                    <legend>Incident</legend>
                                    <div className="filter-group">
                                        <select
                                            className="occ-slct"
                                            name='inc'
                                            onChange={handleFilter}
                                            id='inc-slct-search'
                                            >
                                            <option value='0'>ALL</option>
                                            {incidentList.map((inc) => (
                                                <option 
                                                    key={inc.id} 
                                                    value={inc.id}
                                                >
                                                    {inc.name}
                                                </option>
                                            ))}
                                        </select>

                                    </div>
                                    
                                </fieldset>
                                <fieldset style={statusMediaPanel}>
                                    <legend>
                                        <input type="radio" name="victimsNumbers" value='0' defaultChecked onChange={handleInvolved}/> All occurrences&nbsp;&nbsp;&nbsp;&nbsp;
                                        <input type="radio" name="victimsNumbers" value='1' onChange={handleInvolved}/> With persons involved <br />
                                        <label htmlFor="">Use * to exclude this field from the query</label>
                                    </legend>
                                    <div className="involved-div">
                                        <label htmlFor="vic-lb-ipt">VICTIMS</label><br />
                                        <input
                                            type="text"
                                            name="victim"
                                            value={filters.victim}
                                            onChange={handlePersons}
                                            className="personsInvolvedNumbers"
                                            id="vic-lb-ipt"
                                            disabled
                                        />
                                    </div>
                                    <div className="involved-div">
                                        <label htmlFor="off-lb-ipt">OFFENDERS</label><br />
                                        <input
                                            type="text"
                                            name="offender"
                                            value={filters.offender}
                                            onChange={handlePersons}
                                            className="personsInvolvedNumbers"
                                            id='off-lb-ipt'
                                            disabled
                                        />
                                    </div>
                                    <div className="involved-div">
                                        <label htmlFor="inj-lb-ipt">INJURED</label><br />
                                        <input
                                            type="text"
                                            name="injured"
                                            value={filters.injured}
                                            onChange={handlePersons}
                                            className="personsInvolvedNumbers"
                                            id='inj-lb-ipt'
                                            disabled
                                        />
                                    </div>
                                    <div className="involved-div">
                                        <label htmlFor="dec-lb-ipt">DECEASED</label><br />
                                        <input
                                            type="text"
                                            name="deceased"
                                            value={filters.deceased}
                                            onChange={handlePersons}
                                            className="personsInvolvedNumbers"
                                            id='dec-lb-ipt'
                                            disabled
                                        />
                                    </div>
                                </fieldset>
                                <fieldset style={statusMediaPanel}>
                                    <legend>Entity Case</legend>
                                    <div className="filter-group">
                                        <select
                                            className="occ-slct"
                                            name='ent'
                                            onChange={handleFilter}
                                            id='ent-slct-search'
                                            >
                                            <option value='0'>ALL</option>
                                            {entt.map((ent) => (
                                                <option 
                                                    key={ent.id} 
                                                    value={ent.id}
                                                >
                                                    {ent.name}
                                                </option>
                                            ))}
                                        </select>

                                    </div>
                                    
                                </fieldset>
                                
                                <fieldset style={statusMediaPanel}>
                                    <legend>User (email address)</legend>
                                    <input
                                        type="text"
                                        name="username"
                                        placeholder="email address"
                                        value={filters.username}
                                        onChange={handleFilter}
                                    />
                                </fieldset>
                            </div>
                        </div>
                    </div>  


                    {(list && list.length>0) &&
                        <div className="full-form-left-container">
                            <table className="tb-occ">
                                <thead>
                                    <tr>
                                        <th>ID</th><th>DATE</th><th>LOCATION</th><th>DESCRIPTION</th><th>SHOW</th>
                                    </tr>
                                </thead>
                            </table>
                            <div className="occ-table" id={(moreFilter)?"tb-scroll-occ_2":"tb-scroll-occ"}>
                                {/* <table className="tb-occ"> */}
                                <table className="tb-occ" id={(moreFilter)?"tb-occ_2":"tb_occ"}>
                                    <tbody>
                                    {
                                        list.map((item)=>(
                                        <React.Fragment key={item.id}>
                                            <tr>
                                                <td>{item.id}</td>
                                                <td>{item.date}</td>
                                                <td>{item.location}</td>
                                                <td>{item.description}</td>
                                                <td><button onClick={()=>handleShow(item.id)}>{(show==item.id)?'...LESS':'MORE'}</button></td>
                                            </tr>

                                            {(show==item.id)&&
                                                <tr>
                                                    <td colSpan='5'>
                                                        <div className="div-tb-info">
                                                            <div className="div-tb-info-involved-2">
                                                                {(item.notes) &&
                                                                    <><b>OCC. NOTES</b> <br/><i>{item.notes}</i></>
                                                                }
                                                                <br /><br />
                                                                {(item.extra_notes) &&
                                                                    <>
                                                                        <b>EXTRA NOTES</b> <br/><i>{item.extra_notes}</i>
                                                                    </>
                                                                }

                                                            </div>
                                                            <div className="div-tb-info-involved-2">
                                                                {(item.entity_case!==null) &&
                                                                    <>
                                                                        <b>ENTITY CASE</b> <br/>
                                                                        {item.entity_case.map((linha)=>(
                                                                            <>
                                                                                <u>{linha.name} :</u>
                                                                                <p><i>Participation on Occ {item.id} = {handleCodeParticipation(linha.participation)}</i> </p>
                                                                            </>
                                                                        ))}
                                                                    </>
                                                                }
                                                            </div>
                                                            <div className="div-tb-info-involved-3">
                                                                <p>
                                                                    <label htmlFor="">VICTIMS</label>
                                                                    <input type="text" value={item.victim} disabled/>
                                                                </p>
                                                                <p>
                                                                    <label htmlFor="">OFFENDERS</label>
                                                                    <input type="text" value={item.offender} disabled/>
                                                                </p>
                                                                <p>
                                                                    <label htmlFor="">INJURED</label>
                                                                    <input type="text" value={item.injured} disabled/>
                                                                </p>
                                                                <p>
                                                                    <label htmlFor="">DECEASED</label>
                                                                    <input type="text" value={item.deceased} disabled/>
                                                                </p>
                                                            </div>
                                                            <div className="div-tb-info-involved">
                                                                <label><b>DOCUMENT INFO</b></label> <br/>
                                                                <label>Occurrence submited by user <b>{item.user.name}</b> on <b>{item.created_at.slice(0,10)}</b></label>
                                                                {(!item.notification_id) &&
                                                                    <label>No notifications attached to this occurrence</label>
                                                                }
                                                                {(item.notification_id) &&
                                                                    <label>Notification : <b>{item.notification_id}</b> </label>
                                                                }
                                                                {(!item.pre_occurrence_id) &&
                                                                    <label>No importing pre-occurrence</label>
                                                                }
                                                                {(item.pre_occurrence_id) &&
                                                                    <label>Pre-occurrence <b>{item.pre_occurrence_id}</b> </label>
                                                                }
                                                                {(!item.media) &&
                                                                    <label>No media files attached to this occurrence</label>
                                                                }
                                                                {(item.media) &&
                                                                    <label>Media file : <b>{JSON.parse(item.media)}</b></label>
                                                                }

                                                                
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            }
                                            

                                            {(show==item.id && item.media!== null)&&
                                                <tr>
                                                    <td colSpan='5'>
                                                        {JSON.parse(item.media).map((val, index1)=>(
                                                            <img key={index1} src={`http://getdata.local/storage/${user.db_name}/occurrence/${val}`} />
                                                        ))}
                                                    </td>
                                                </tr>
                                            }
                                        </React.Fragment>
                                        ))
                                    }
                                    </tbody>
                                </table>
                            </div>                            
                        </div>
                    }     
                            
                </div>

                

                <div className="full-form-right">
                    {/* MODO LIST */}
                        {(btn.search && btn.list===false && btn.create) &&
                            <>
                                <button className="bt-search" onClick={() => handleBtn('search')}>SEARCH</button>
                                <hr />
                                <button className="bt-list-preocc-inactive" disabled>RECORDS (LIST) </button>
                                {unlock(user, 'occurrences', 'create')  && 
                                    <button className="bt-new-preocc" onClick={() => handleBtn('create')}>CREATE</button>
                                }    
                            </>
                        }
                    {/* MODO CREATE */}
                        {(btn.save && btn.list && btn.create===false) &&
                            <>
                                <button className="bt-save" onClick={() => handleBtn('save')}>SAVE</button>
                                <hr />
                                <button className="bt-list-preocc" onClick={() => handleBtn('list')}>RECORDS (LIST) </button>
                                <button className="bt-new-preocc-inactive" disabled>CREATE</button>
                            </>
                        }
                    
                    <hr />
                    <button className="bt-pre-occ" onClick={() => setMenu('preOccurrence')}>GO TO <br/> PRE OCCURRENCE</button>
                    <button className="bt-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>

            </div> 
        </>       
    )
}




