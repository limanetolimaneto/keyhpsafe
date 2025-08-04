import { useState, useEffect } from "react";
import { useContent } from "../../../context/ContentContext";
import { useAuth } from "../../../context/AuthContext";
import { unlock } from "../../../utils/unlockUtils";
import axios from "axios";

export default function OccMonth(){
// == REACT HOOKS =================================== 
    const [pdfUrl, setPdfUrl] = useState(null);
    const{setUser, user, token} = useAuth();
    const {setMenu, setPop, setNotification} = useContent();
    const [month, setMonth] = useState([])
    const {report, setReport} = useState()
    const [filters, setFilters] = useState({
        totalizer:'date',
        showFull:'full',
        fullMonthId:'',
        dateFrom: '2019-01-01',
        dateTo: new Date().toISOString().slice(0, 10),
        analyticalListing:false,
        listOccurrences:true,
        onlyTotalizers:false,
        showHeader: 'default',
    })
    const [layout,setLayout] = useState([])

    const handleLayout = (event) => {
        setLayout((data) => ({
            ...data,
                [event.target.name]:event.target.value
        }))
    }
    const handleFilters = (event) => {
        const {name, value, type, checked} = event.target
        setFilters((data) => ({
            ...data,
                [name]: (type=='checkbox')?checked:value
        }))
    }
    const generatePdf = async () => {
        console.log(filters)
        try {
            const response = await axios.get('http://getdata.local/api/occurrence-month',{
                    params: { db_name: user.db_name, filters:filters, header:layout},
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            },
                    responseType: 'blob'
                        })
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            setPdfUrl(url);
        }  catch (error) {
            console.error(error)
        }
    }
    const handleSave = () => {
        const link = document.createElement('a');
        link.href = pdfUrl;
        link.download = 'relatorio.pdf'; // nome do arquivo salvo
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    const handleClose = () => {
        setPdfUrl(null)
    }
    const confirm = () => {
        setNotification({
            frame:true,
            title:'OCCURRENCES X MONTH REPORT',
            message: 'CONFIRM PDF REPORT',
            functionExist:true,
            functionData: generatePdf
        })
    }
    // const [selectedMonth, setSelectedMonth] = useState("");
    // const handleChange = (e) => {
    //     setSelectedMonth(e.target.value);
    // };

    const handleSaveHeader = async() => {
        try {
            const response = await axios.put('http://getdata.local/api/report/1', layout, {
                    params: { db_name: user.db_name},
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                console.log(response.data)
                // if(response.status==200){
                //     setCategoryList(response.data.content)
                // }
        }  catch (error) {
            console.error(error)
        }
    }
    useEffect(()=>{
        const getReport = async() => {
            try {
                    const response = await axios.get('http://getdata.local/api/report',{
                        params: { db_name: user.db_name},
                        headers: {  "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                }})
                    console.log(response.data)
                    // if(response.status==200){
                    //     setCategoryList(response.data.content)
                    // }
                    setLayout(response.data.content)
            }  catch (error) {
               console.error(error)
            }
        }
        getReport()
        
    },[])
    useEffect(()=>{
        const monthsArray = [];
        for (let index = 0; index <= 11; index++) {
            let monthId = index + 1;
            let monthName = new Date(2025, index).toLocaleDateString('en-US', {
            month: 'long',
            });
            monthsArray.push({ id: monthId, name: monthName });
        }
        setMonth(monthsArray);
    },[])
    return(
        <>
            <h4>OCCURRENCE X MONTH - REPORT</h4>
            <div className="full-form">
                {unlock(user, 'reports','generate') &&
                    <div className="full-form-left">
                        <div className="full-form-left-container" id={(pdfUrl==null)?'element-visible':'element-invisible'}>
                            <h5 className="pre-occ-horizontal">REPORT DETAILS</h5>
                            <div className="div-report">
                                <div>
                                    <fieldset>
                                        <legend>DATE FILTER</legend>
                                       
                                        <div className={(filters.showFull=='full')? 'div-display-month-block' : 'div-display-month-none'}>
                                            <fieldset className="fieldset-report-date-month">
                                                <label htmlFor="date-from-to">MONTH</label> 
                                                 <select id="month" name='fullMonthId' value={filters.fullMonthId} onChange={handleFilters}>
                                                    <option value="">&nbsp;&nbsp;SELECT A MONTH&nbsp;&nbsp;</option>
                                                    {month.map((m) => (
                                                    <option 
                                                        key={m.id} 
                                                        value={m.id}
                                                        name='fullMonthId'
                                                    >
                                                        {m.name}
                                                    </option>
                                                    ))}
                                                </select>
                                            </fieldset>
                                        </div>

                                        <div className={(filters.showFull=='full')? 'div-display-month-none' : 'div-display-month-block'}>
                                            <fieldset className="fieldset-report-date">
                                                <label htmlFor="date-from">FROM</label>
                                                <input type="date" name="dateFrom" id="date-from" value={filters.dateFrom} onChange={handleFilters}/>
                                            </fieldset>
                                            <fieldset className="fieldset-report-date">
                                                <label htmlFor="date-to">TO</label>
                                                <input type="date" name="dateTo" id="date-to" value={filters.dateTo} onChange={handleFilters}/>
                                            </fieldset>
                                        </div>
                                        
                                        <p className="full-month">
                                            <label>
                                                <input type='radio' name='showFull' value='full' onChange={handleFilters} defaultChecked/>
                                                FULL MONTH
                                            </label>
                                            <label>
                                                <input type='radio' name='showFull' value='range' onChange={handleFilters}/>
                                                RANGE
                                            </label>
                                        </p>
                                    </fieldset>
                                </div>
                                <div>
                                    <fieldset>
                                        <legend>HEADER</legend>
                                        <div className="reduce-data-header">
                                            <fieldset>
                                                <input type="radio" name="showHeader" value='default' onChange={handleFilters} defaultChecked/>
                                                <label>DEFAULT</label>
                                                <input id='input-header' type="text" name="name" value={layout.name} onChange={handleLayout} disabled={(filters.showHeader=='default')?true:false}/>
                                                <input type='hidden' value={layout.id}/>
                                            </fieldset>
                                            <fieldset>
                                                <input type="radio" name="showHeader" value='edit' onChange={handleFilters} disabled={(filters.showHeader=='edit')?true:false}/>
                                                <label>EDIT</label>
                                                <button className="btn-save-header" onClick={handleSaveHeader} id={(filters.showHeader=='edit')?'element-visible':'element-invisible'}>SAVE</button>
                                            </fieldset>
                                                
                                        </div>
                                        <div className="full-header-content">
                                            <p>HEADER: <input type='text'id='input-header' name='header' value={layout.header} onChange={handleLayout} disabled={(filters.showHeader=='default')?true:false}/></p>
                                            <p>TITLE: <input type='text'id='input-header' name='title' value={layout.title} onChange={handleLayout} disabled={(filters.showHeader=='default')?true:false}/></p>
                                            <p>SUBTITLE: <input type='text'id='input-header' name='subtitle' value={layout.subtitle} onChange={handleLayout} disabled={(filters.showHeader=='default')?true:false}/></p>
                                            <p>INFO 1: <input type='text'id='input-header' name='info1' value={layout.info1} onChange={handleLayout} disabled={(filters.showHeader=='default')?true:false}/></p>
                                            <p>INFO 2: <input type='text'id='input-header' name='info2' value={layout.info2} onChange={handleLayout} disabled={(filters.showHeader=='default')?true:false}/></p>
                                        </div>
                                    </fieldset>
                                </div>
                               
                                
                                <div>
                                    <fieldset>
                                        <legend>DEFAULT FIELDS </legend>
                                        <div className="reduce-data">
                                             <fieldset>
                                                <input type="checkbox" name="analyticalListing" onChange={handleFilters} />
                                                <label>ANALYTICAL LISTING - <i><b>ORDERED BY YEAR/MONTH</b></i></label>
                                            </fieldset>
                                            {(!filters.analyticalListing) &&
                                            <>
                                            <fieldset>
                                                <input type="checkbox" name="listOccurrences" onChange={handleFilters} defaultChecked/>
                                                <label>LIST OCCURRENCES</label>
                                            </fieldset>
                                           
                                                {(!filters.listOccurrences) &&
                                                <fieldset>  
                                                    <input type="checkbox" name="onlyTotalizers" defaultChecked disabled/>
                                                    <label htmlFor="">ONLY TOTALIZERS</label>
                                                </fieldset>
                                                }
                                            </>
                                            }
                                        </div>
                                    </fieldset>
                                </div>
                                 <div>
                                    <fieldset>
                                        <legend>TOTALIZERS</legend>
                                        <fieldset>
                                            <input type="radio" name="totalizer" value='date' id="order-by-date" onChange={handleFilters} defaultChecked/>
                                            <label htmlFor='order-by-date'>DATE</label>
                                        </fieldset>
                                        <fieldset>
                                            <input type="radio" name="totalizer" value='incident' id="order-by-incident" onChange={handleFilters} />
                                            <label htmlFor='order-by-incident'>INCIDENT</label>
                                        </fieldset>
                                        <fieldset>  
                                            <input type="radio" name="totalizer" value='location' id="order-by-location" onChange={handleFilters} />
                                            <label htmlFor="order-by-location">LOCATION</label>
                                        </fieldset>
                                    </fieldset>
                                </div>
                              
                            </div>
                        </div>
                        <div className="full-form-left-container" id={(pdfUrl==null)?'element-invisible':'element-visible'}>
                            <div style={{ width: '100%', height: '560px' }}>
                                <iframe
                                    src={pdfUrl}
                                    title="Relatório PDF"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 'none' }}
                                />
                            </div>
                        </div>
                    </div>
                }
                {!unlock(user, 'reports','generate') &&
                    <div className="info-text unlocked">
                        YOUR CURRENT ACCESS LEVEL DOES NOT INCLUDE THIS FEATURE
                    </div>
                }
                {unlock(user, 'reports','generate') &&
                    <div className="full-form-right">
                        <br />
                        <button className={(pdfUrl==null)? 'bt-pdf-gen-active':'bt-pdf-gen-inactive'} onClick={() => confirm()} disabled={(pdfUrl==null)?false:true}>GENERATE PDF</button>
                        <button className={(pdfUrl==null)? 'bt-pdf-gen-inactive':'bt-pdf-gen-active'} onClick={() => handleSave()} disabled={(pdfUrl==null)?true:false}>SAVE</button>
                        <button className={(pdfUrl==null)? 'bt-pdf-gen-inactive':'bt-pdf-gen-active'} onClick={() => handleClose()} disabled={(pdfUrl==null)?true:false}>CLOSE</button>
                        <br/><hr/><br/>

                       
                        <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                    </div>
                }
            </div> 
        </>     
    )
}