import { useContent } from "../../../context/ContentContext"

export default function NewOccurrence(){
    const {setMenu, setPop} = useContent();
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
    return(
        <>
            <h4>NEW OCCURRENCE</h4>
            <div className="new-grid">
                <div className="new-left">
                    <div className="new-left-grid-1">
                        <h5>DATE/TIME</h5>
                        <p><label>DATE</label><input type="date"/></p>
                        <p><label>DAY</label><input type="text" disabled placeholder="day"/></p>
                        <p><label>INCIDENT TIME</label><input type="time"/></p>
                        <p><label>REPORTED TIME</label><input type="time"/></p>
                    </div>
                    <div className="new-left-grid-2">
                        <h5>EVENT</h5>
                        <p> <label>REGION</label>
                            <select>
                                <option>DEFAULT</option>
                            </select>
                        </p>
                        <p>
                            <label>LOCATION</label>
                            <input className="tool-ipt-location"  type='text'/>
                        </p>
                        <p>
                            <label>LANDMARK</label>
                            <input className="tool-ipt-landmark" type='text'/>
                        </p>
                        
                        <p> <label>CATEGORY</label>
                            <select>
                                <option>DEFAULT</option>
                            </select>
                        </p>
                        <p>
                            <label>DESCRIPTION</label>
                            <input className="tool-ipt-description"  type='text'/>
                        </p>
                        <p>
                            <label>NOTES</label>
                            <input className="tool-ipt-notes"  type='text'/>
                        </p>
                    </div>
                    <div className="new-left-grid-3">
                        <h5>COMPLEMENT</h5>
                        <p> 
                            <label>VICTIMS</label>
                            <input className="tool-ipt-nb" type="number"/>
                        </p>
                        <p> 
                            <label>OFFENDERS</label>
                            <input className="tool-ipt-nb" type="number"/>
                        </p>
                        <p> 
                            <label>INJURED</label>
                            <input className="tool-ipt-nb" type="number"/>
                        </p>
                        <p> 
                            <label>DECEASED</label>
                            <input className="tool-ipt-nb" type="number"/>
                        </p>
                        <p>
                            <label>MEDIA</label>
                            <input className="tool-ipt-media" type="text"/>
                        </p>
                        <p>
                            <label>ZONE</label>
                            <input className="tool-ipt-zone" type="text"/>
                        </p>
                        <p className="extranotes-grid">
                            <label>EXTRA NOTES</label>
                            <input className="tool-ipt-extranotes" type="text"/>
                        </p>
                    </div>
                </div>
                <div className="new-right">
                    <button className="bt-list-preocc" onClick={() => setMenu('preOccurrence')}>PRE OCCURRENCE</button>
                    {/* <button className="tool-btn-save">SAVE</button>
                    <button className="tool-btn-incident" onClick={() => handlePopClick('incidents')}>LIST INCIDENTS</button>
                    <button className="tool-btn-region" onClick={() => handlePopClick('regions')}>LIST/SET REGION</button>
                    <button className="tool-btn-cancel">CANCEL</button> */}
                </div>
            </div> 
        </>       
    )
}




