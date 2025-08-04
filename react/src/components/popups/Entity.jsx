import { useContent } from "../../context/ContentContext"
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

export default function Entity() {
  const{setUser, user, token} = useAuth();
  const {setPop, setNotification, setPreImported, ent, setEnt} = useContent();
  const [entity, setEntity] = useState([]);

  const handleImport = (id, name) => {
    setEnt((data) => {
        const exists = data.some(item => item.id === id);

        if (exists) {
        // Remove o item com esse id
        return data.filter(item => item.id !== id);
        } else {
        // Adiciona novo item
        return [...data, { id, name, participation:3 }];
        }
    });
    };

    const handleParticipation = (event, id) => {
        const participation = event.target.value
        setEnt(data => 
            data.map(item => 
                item.id === id ? {...item, participation} : item        
            )
        )
    }


    const handleCheckParticipation = (val, id) => {
        return ent.some(item => item.id === id && item.participation == val)
    }



  useEffect(() => {
    const data = async() => {
      try{
       const response = await axios.get('http://getdata.local/api/entity',{
              params: { db_name: user.db_name },
             headers: { "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }})
        if(response.status=200){
          setEntity(response.data.content)
        }
        }catch(error){
          console.error('Error Listing Entity cases:', error)
        }
    }
    data()
  },[])

  return (
    <>
        <div className="pre-occ-pop">
            <h4>ENTITY CASES <button className="tool-btn-cancel" onClick={()=>{ console.log(ent)
                                                                                setPop({frame:false,name:''})}}>CLOSE</button></h4>
            {/* <div className="pre-occ-pop-div"> */}
            <div className="occ-pop-ent">
                <div>
                    <table className="import-entity-case">
                        <thead>
                            <tr>
                            <th>ID</th>
                            <th>CASE</th>
                            <th>TYPE</th>
                            <th>CLASS.</th>
                            <th>NOTES</th>
                            <th>IMPORT</th>
                        </tr>
                        </thead>
                    </table>
                </div>
                
                <div>
                    <table className="import-entity-case">
                    <tbody>
                    {entity.map((item)=>(
                        <tr key={item.id}>
                            <td>{item.id}</td> 
                            <td>{item.name}</td>
                            <td>{item.type.name}</td>
                            <td>{item.type.classification}</td>
                            <td>{item.notes}</td>
                            <td><button onClick={()=>handleImport(item.id,item.name)}>&nbsp;</button></td>
                        </tr>
                    ))

                    }
                    </tbody>
                    </table>
                </div>

                <div>
                    <table className="import-entity-case">
                        <thead>
                            {(ent.length>0)&& (
                                ent.map((item)=>(
                                    <tr key={item.id}>
                                        <th colSpan='6'>
                                            <div className="div-import-ent">
                                                <b>ID : &nbsp;&nbsp;</b>
                                                <u>{item.id}</u> &nbsp;&nbsp;&nbsp;&nbsp;<br />
                                                <b>NAME : &nbsp;&nbsp;</b>
                                                <u>{item.name}</u> <br />
                                                <b>IDENTIFIED BY COMMUNITY MEMBERS AS : &nbsp;&nbsp;</b> 
                                                <input type="radio" name={`participation_${item.id}`} value='1' onChange={(event) => handleParticipation(event, item.id)} checked={handleCheckParticipation(1,item.id)}/>AGGRESSOR
                                                <input type="radio" name={`participation_${item.id}`} value='2' onChange={(event) => handleParticipation(event, item.id)} checked={handleCheckParticipation(2, item.id)}/>VICTIM
                                                <input type="radio" name={`participation_${item.id}`} value='3' onChange={(event) => handleParticipation(event, item.id)} checked={handleCheckParticipation(3, item.id)}/>INSUFICIENT INFORMATION
                                                
                                            </div>
                                           
                                        </th>
                                    </tr>
                                ))
                            )}
                        </thead>
                    </table>
                </div>
            </div>

           
        </div>
    </>
  )
}
