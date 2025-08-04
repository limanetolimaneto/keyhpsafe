import { useState } from "react";
import { useContent } from "../../context/ContentContext"
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

export default function NewPerson(){
    const{user, token} = useAuth();
    const {setMenu, setPop,regionActive, setNotification} = useContent();
    const activeId = regionActive.map((val) => val.id);
    const[person, setPerson] = useState({
        user_id:user.id,
        region_id:activeId,
        zone_name:'',
        name:'',
        nickname:'',
        address:'',
        photo:'',
        notes:'',
        role:'victim'

    });
    const handlePerson = (event) => {
        const {name,value} = event.target;
        setPerson((data)=>({
            ...data, 
            [name]:value
        })) 
    } 
    const handleSave = async () => {
        if(person.name==''){
            setNotification({
                frame:true,
                title:'Error validating name field',
                message:'The name field is required.' 
            })
        }else{
            try{
                const response = await axios.post('http://getdata.local/api/person', person, {
                    headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
                    if(response.status==200){
                        setNotification({
                            frame:true,
                            title:'Person created Successfully',
                            message:`The Person ${response.data.content} was created`
                        })
                    }
            } catch (error) {
                console.error('Error saving person:', error);
            }
        };
    }
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
   
    return(
        <>
            <h4>NEW PERSON</h4>
            <div className="new-grid">
                <div className="new-left">
                    <div className="new-left-grid-1">
                        <h5>DETAILS</h5>
                        <p><label className="tool-lb">NAME</label><br />
                            <input className="tool-ipt" type="text"
                                name='name'
                                onChange={(event) => handlePerson(event)}
                                value={person.name}
                            />
                        </p>
                        <p><label className="tool-lb">NICKNAME</label><br />
                            <input className="tool-ipt" type="text"
                                name='nickname'
                                onChange={(event) => handlePerson(event)}
                                value={person.nickname}
                            />
                        </p>
                        <p><label className="tool-lb">PHOTO</label><br />
                            <input className="tool-ipt" type="text"
                                name='photo'
                                onChange={(event) => handlePerson(event)}
                                value={person.photo}
                            />
                        </p>
                        <p>
                            <label className="tool-lb">ROLE</label><br />

                            <input 
                                type="radio" 
                                name="role" 
                                value="victim"
                                checked={person.role === 'victim'}
                                onChange={handlePerson}
                            /> 
                            <label className="tool-lb">VICTIM</label>

                            <input 
                                type="radio" 
                                name="role" 
                                value="offender"
                                checked={person.role === 'offender'}
                                onChange={handlePerson}
                            />
                            <label className="tool-lb">OFFENDER</label>

                            <input 
                                type="radio" 
                                name="role" 
                                value="both"
                                checked={person.role === 'both'}
                                onChange={handlePerson}
                            />
                            <label className="tool-lb">BOTH</label>
                        </p>

                        
                        <p><label className="tool-lb">NOTES</label><br />
                            <input className="tool-ipt" type="text" style={{width:'180%'}}
                                name='notes'
                                onChange={(event) => handlePerson(event)}
                                value={person.notes}
                            />
                        </p>
                        <br /><br /><br />
                        <p className="item_4_4"><label className="tool-lb">ADDRESS</label><br />
                            <input className="tool-ipt" type="text"
                                name='address'
                                onChange={(event) => handlePerson(event)}
                                value={person.address}
                            />
                        </p>
                        <p className="item_4_4"><label className="tool-lb">ZONE</label><br />
                            <input className="tool-ipt" type="text"
                                name='zone'
                                onChange={(event) => handlePerson(event)}
                                value={person.zone}
                                checked={true}
                            />
                        </p>
                    </div>
                </div>
                <div className="new-right">
                <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listPerson')}>LIST</button>
                    <button type='button' className="btn-nav-active" >ADD NEW</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editPerson')}>EDIT</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deletePerson')}>DELETE</button>
                    <br/><hr/><br/>
                    <button className="tool-btn-save" onClick={() => handleSave()}>SAVE</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                </div>
            </div> 
        </>       
    )
}

