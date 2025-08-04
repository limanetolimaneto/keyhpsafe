import { useContent } from "../../context/ContentContext"
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

export default function ImportPreOccurrence() {
  const{setUser, user, token} = useAuth();
  const {setPop, setNotification, setPreImported} = useContent();
  const [pre, setPre] = useState([]);
 
  const handleImport = (id) => {
    const selectedPre = pre.find((item) => item.id === id);
    if (selectedPre) {
        setPreImported(selectedPre);
    }
    setPop({frame:false,name:''})
  }

  useEffect(() => {
    const data = async() => {
      const filters = {
        status: 'pending'  
      }
      try{
       const response = await axios.get('http://getdata.local/api/pre-occurrence/search',{
              params: { db_name: user.db_name, filter: filters },
             headers: {  "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }})
              // console.log(response.data)
        if(response.status=200){
          setPre(response.data.content)
        }
        }catch(error){
          console.error('Error Listing pre occurrence:', error)
        }
    }
    data()
  },[])

  return (
    <>
        <div className="pre-occ-pop">
            <h4>PRE OCCURRENCES <button className="tool-btn-cancel" onClick={()=>setPop({frame:false,name:''})}>CLOSE</button></h4>
            <div className="pre-occ-pop-div">
              <table className="import-pre">
                <thead>
                  <tr>
                    <th>ID</th><th>DATE</th><th>USER</th><th>LOCATION</th><th>DESCRIPTION</th><th>MEDIA</th><th></th>
                  </tr>
                </thead>
              </table>
              <div className="import-pre-div">

             
              <table className="import-pre">
                <tbody>
                  {pre.map((item)=>(
                    <tr key={item.id}>
                      <td>{item.id}</td><td>{item.date}</td><td>{item.user_id}</td><td>{item.location}</td><td>{item.description}</td><td>{(item.media)?'Media':'no'}</td><td><button onClick={()=>handleImport(item.id)}></button></td>
                    </tr>
                  ))

                  }
                </tbody>
              </table>
             </div>
            </div>
        </div>
    </>
  )
}
