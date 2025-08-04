import { useContent } from "../../../context/ContentContext"
import { useState, useEffect } from "react";
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";

export default function PreOccurrence(){
// == REACT HOOKS =================================== 
    const {setNotification, setMenu, setPop} = useContent();
    const{setUser, user, token} = useAuth();


// == Objects =======================================
    // ============================================================================================ //
    // == Search/Create  => Mode
        // == Constants used to reset date and time input values
            const yesterday = "2019-01-01"            
            const today = new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD'
            const now = new Date().toLocaleTimeString('en-US', { hour12: false, timeStyle: "short" });

        
    // ============================================================================================ //
    // == Search => Mode
        // == State used to toogle visibility of an extra row in the table
            const [show, setShow] = useState(0);
        
        // Object holding the list of prevOccurrences
            const [list, setList] = useState([])

        // Object for passing search filters in a GET request
            const [filters, setFilters] = useState({
                from: "",
                to: "",
                username: "",
                media: "all",
                status:"pending",
            });
    // ============================================================================================ //
    // == Create => Mode
        // Object used to store a new prevOccurrence before sending it in a POST request
            const [pre, setPre] = useState({
                date: '',
                time: '',
                location: '',
                landmark: '',
                description: '',
                media: [],
            })

    // ============================================================================================ //
    // == Image handling
        const [img, setImg] = useState([]);
        // Shows the image of the file selected through the file input
            const handleImg = (event) => {
                const file = event.target.files[0];
                if (!file || !file.type.startsWith("image/")) return;

                setImg(prev => [...prev, file]);
                setPre(prev => ({
                    ...prev,
                    media: [...prev.media, file]
                }));

                event.target.value = null;
            };
        // Remove Image
            const removeImg = (indexToRemove) => {
                setImg(images => images.filter((_, i) => i !== indexToRemove));
                setPre(data => ({
                    ...data,
                    media: data.media.filter((_, index) => index !== indexToRemove)
                }));
            };


    // =========================================================================================== //
    // Functions 
        // Modifies the filters object using the component event
            const handleFilter = (e) => {
                const { name, value, type, checked } = e.target;
                setFilters((prev) => ({
                    ...prev,
                    [name]: type === "checkbox" ? checked : value,
                }));
            };
           
        // Updates the 'show' state
            const handleShow = (id) => {
                if(show==id){
                    setShow(0)    
                }else{
                    setShow(id)
                }
            } 

        // == Updates the 'pre' state
            const handleChange = (event) => {
                setPre((data)=>({
                    ...data,
                    [event.target.name]:event.target.value
                }))
            }

        // Object used to manage buttons: list, create, save, cancel
            const [btn, setBtn] = useState({
                search: true,
                save: false,
                list: false,
                create: true,
            })

    // =========================================================================================== //
    // Button Create ==
        // Updates the state of the btn constant for the prevOccurrence insertion screen
            const handleCreate = () => {
                setPre({
                    date: today,//isoDate,//formattedDate,
                    time: now,//formattedTime,
                    location: '',
                    landmark: '',
                    description: '',
                    media: [],
                })
                setBtn({
                    search: false,
                    save: true,
                    list: true,
                    create: false,
                })    
                setList([]);
                setShow(0); 
            }  

    // =========================================================================================== //
    // Button Record List ==
        // Updates the btn state for the prevOccurrence list screen
            const handleList = () => {
                setBtn({
                    search: true,
                    save: false,
                    list: false,
                    create: true,
                })    
            } 

    // =========================================================================================== //
    // GET Request => Button search ==
        const handleSearch = async() => {
            // console.log(filters)
            try{
                const response = await axios.get('http://getdata.local/api/pre-occurrence/search', {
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

    // =========================================================================================== //
    // POST Request => Button save ==
        const savePre = async() => {
            const formData = new FormData();
            pre.media.forEach((file, index) => {
                formData.append(`media[]`, file);
            });
            formData.append('data', JSON.stringify({ ...pre, media: undefined }));
            // const formData = new FormData();
            // formData.append('media',pre.media)
            // formData.append('data',JSON.stringify({...pre, media: undefined}));
            console.log(formData)
            try {
                const response = await axios.post('http://getdata.local/api/pre-occurrence',formData,{
                params: { db_name: user.db_name },
                headers: {"Authorization": `Bearer ${token}`}
                })
                console.log(response.data)
                if(response.status==200){
                        setNotification({
                            frame:true,
                            title: response.data.message,
                            message: response.data.content
                        })
                }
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

        // Shows an alert and triggers the savePre function
            const handleSave = () => {
                setNotification({
                    frame:true,
                    title:'Are you Sure you want to save a new Pre Occurrence?',
                    message: 'Confirm New Pre Occurrence',
                    functionExist:true,
                    functionData: savePre
                })
            }

    // =========================================================================================== //
    // Handle buttons
        // Controls the clicked buttons: save, search, records (list)
            const handleBtn = (cmd) => {
                switch (cmd) {
                    case 'save':
                        handleSave()
                        break;
                    case 'search':
                        handleSearch()
                        break;
                    case 'list':
                        handleList()
                        break;
                    case 'create':
                        handleCreate()
                        break;
                    
                    default:
                        break;
                }
            }

    useEffect(()=>{
        const data = () => {
            setFilters({
                from: yesterday,
                to: today,
                username: "",
                media: "all",
                status:"pending",
            })
        }
        data()
    },[])

    // ===============================
    // == STYLES =====================
        const statusMediaPanel = {
            display: 'flex',
            justifyContent: 'space-evenly'
        }


    return(
        <>
            <h4>PRE OCCURRENCE MANAGEMENT</h4>
            <div className="full-form">
                <div className="full-form-left">
                    <div className="full-form-left-container">
                        {/* TOPO -> MODO LIST */}
                            {btn.search && 
                                <>
                                    <h5 className="pre-occ-horizontal">PRE OCCURRENCE - LIST</h5>
                                    <div className="pre-occ-filters">
                                        <fieldset>
                                            <legend>Filter by Date</legend>
                                            <div className="filter-group">
                                            <label>From:</label>
                                            <input type="date" name="from" value={filters.from} onChange={handleFilter} />
                                            <label>To:</label>
                                            <input type="date" name="to" value={filters.to} onChange={handleFilter} />
                                            </div>
                                        </fieldset>

                                       
                                        <fieldset style={statusMediaPanel}>
                                            <legend>Status</legend>
                                            <label>
                                                <input type="radio" name="status" value="pending" defaultChecked onChange={handleFilter}/>Pending
                                            </label> 
                                            <label>
                                                <input type="radio" name="status" value="imported" onChange={handleFilter}/>Imported
                                            </label> 
                                            <label>
                                                <input type="radio" name="status" value="all" onChange={handleFilter}/>All
                                            </label> 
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
                                            <legend>Filter by User (email address)</legend>
                                            <input
                                            type="text"
                                            name="username"
                                            placeholder="Username"
                                            value={filters.username}
                                            onChange={handleFilter}
                                            />
                                        </fieldset>
                                        
                                    </div>
                                </>
                            }
                    
                        {/* MODO CREATE */}
                        {btn.save && 
                            <>
                                <h5 className="pre-occ-horizontal">PRE OCCURRENCE - CREATE</h5>
                                <div className="pre-occ-new">
                                    <fieldset>
                                        <legend>Date</legend>
                                            <div className="filter-group">
                                                <input type="date" name='date' value={pre.date} onChange={(event)=>handleChange(event)}/>
                                            </div>
                                    </fieldset>
                                    <fieldset>
                                        <legend>Time</legend>
                                            <div className="filter-group">
                                                <input type="time" name='time' value={pre.time} onChange={(event)=>handleChange(event)}/>
                                            </div>
                                    </fieldset>
                                    <fieldset>
                                        <legend>Location</legend>
                                            <div className="filter-group">
                                                <input type="text" name='location' value={pre.location} onChange={(event)=> handleChange(event)}/>
                                            </div>
                                    </fieldset>
                                    <fieldset>
                                        <legend>Landmark</legend>
                                            <div className="filter-group">
                                                <input type="text" name='landmark' value={pre.landmark} onChange={(event)=> handleChange(event)}/>
                                            </div>
                                    </fieldset>
                                </div>
                                <div className="pre-occ-new_1">
                                    <fieldset>
                                        <legend>Description</legend>
                                            <div className="filter-group">
                                                <input type="text" name='description' value={pre.description} onChange={(event)=> handleChange(event)}/>
                                            </div>
                                    </fieldset>
                                </div>
                                <div className="pre-occ-new_1">
                                    <fieldset>
                                        <legend>
                                            <label className="add-media-file" htmlFor="add-media-file">ADD MEDIA FILE</label>
                                            <input type="file"  accept="image/*" id="add-media-file" onChange={(event) => handleImg(event) }/>
                                        </legend>
                                        <div className="image-gallery">
                                            {(pre.media && pre.media.length>0) && <>
                                                {img.map((image, index) => (
                                                    <div key={index} className="image-preview">
                                                    <img src={URL.createObjectURL(image)} alt={`Imagem ${index + 1}`} />
                                                    <button type="button" onClick={() => removeImg(index)}>Remove</button>
                                                    </div>
                                                ))}
                                            </>}
                                        </div>
                                    </fieldset>
                                </div>
                             
                            </>
                        }
                        
                       
                    </div>




                    {(list && list.length>0) &&
                    <div className="full-form-left-container">
                        <table className="tb-pre-occ">
                            <thead>
                                <tr>
                                    <th>ID</th><th>DATE</th><th>LOCATION</th><th>DESCRIPTION</th><th>SHOW</th>
                                </tr>
                            </thead>
                        </table>
                        <div className="pre-occ-table">
                            <table className="tb-pre-occ">
                                <tbody>
                                {
                                    list.map((item)=>(
                                        <>
                                        <tr key={item.id}>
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
                                                            <div className="div-tb-info-involved">
                                                                <label><b>DOCUMENT INFO</b></label> <br/>
                                                                <label>OCCURRENCE SUBMITTED BY USER <b>{item.user_id}</b> ON <b>{item.created_at.slice(0,10)}</b></label>
                                                                <label>NO IMPORTED PRE-OCCURRENCES</label>
                                                                <label>NO MEDIA FILES ATTACHED TO THIS DOCUMENT</label>
                                                            </div>
                                                            <div className="div-tb-info-involved-2">
                                                                <b>LANDMARK</b> <br/>
                                                                <i>{item.landmark}</i>
                                                            </div>
                                                           
                                                            <div>
                                                                

                                                            </div>
                                                           
                                                            
                                                        </div>
                                                    </td>
                                                </tr>
                                            }

                                        {(show==item.id && item.media!== null)&&
                                            <tr>
                                                <td colSpan='5'>
                                                    {JSON.parse(item.media).map((val)=>(
                                                        <img key={val.id} src={`http://getdata.local/storage/${user.db_name}/preoccurrence/${val}`} />
                                                    ))}
                                                </td>
                                            </tr>
                                        }
                                        
                                        </>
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
                                <button className="bt-new-preocc" onClick={() => handleBtn('create')}>CREATE</button>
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
                    <button className="bt-pre-occ" onClick={() => setMenu('occurrence')}>GO TO <br/>OCCURRENCE</button>
                    <button className="bt-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div> 
        </>       
    )
}




