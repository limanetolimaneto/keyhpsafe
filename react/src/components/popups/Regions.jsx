import { useContent } from "../../context/ContentContext"
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

export default function Regions() {
  const [regionList, setRegionList] = useState([])
  const{setUser, user, token} = useAuth();
  const {setPop, setNotification} = useContent();
  const{regionActive, setRegionActive} = useAuth();
  const activeName =  regionActive.map((val)=>val.name);
  const [objActivate, setObjActivate] = useState({}) 
  const handleCloseClick = () => {
    setPop({
      frame:false,
      name:''
    })
  }
  const handleObjActivate = (event) =>{
      const selectedOption = event.target.options[event.target.selectedIndex];
      setObjActivate({
          id: event.target.value,
          name: selectedOption.getAttribute('name'),
          description: selectedOption.getAttribute('description'),
          latitude: selectedOption.getAttribute('latitude'),
          longitude: selectedOption.getAttribute('longitude'),
      })    
  }
  const handleActiveConfirm = async() =>{
    let activeId = regionActive.map((val)=>val.id)[0] // Recupera o id da regiao ativa
    if(Object.values(objActivate).length === 0 || objActivate.id===""){      // Verifica se o selct possui opcao valida
      setNotification({
        frame:true,
        title:'Choose a region',
        message:'The region must be selected'
      })
    }else if(activeId == objActivate.id ){   // Verifica se a regiao enviada e a mesma regiao ativa
      setNotification({
        frame:true,
        title:'Choose a different region',
        message:`The Region ${objActivate.name} is already active!`
      })
    }else{                                         
      try{
        const response = await axios.put(`http://getdata.local/api/user/activate/${objActivate.id}`, { active: true }, {
            params: { db_name: user.db_name },
            headers: {  "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }})
            // console.log(response.data)
            if(response.status==200){
                setUser(response.data.user)
                setRegionActive(response.data.content[1])
                setNotification({
                    frame:true,
                    title:'Region Activated Successfully',
                    message:`The Region ${objActivate.name} was Activated`
                })
            }
      } catch (error) {
          console.error('Erro ao buscar as regiões:', error);
      }
    }
  }


    
    
  
 
  useEffect(() => {
      setRegionList(user.additional_regions)
      if(regionActive.id){
        setObjActivate(regionActive);
      }
  },[regionActive])
  return (
    <>
        <div className="regions-pop">
            <h4>REGIONS <button className="tool-btn-cancel" onClick={() => handleCloseClick()}>CLOSE</button></h4>
            <div className="regioPop-div">
            <h5>ACTIVATE REGION</h5>
              <div className="regioPop-div-activate">
                <div>
                  Current active region &nbsp; <input type="text" value={activeName} disabled/>
                </div>
                <div>
                  Switch active region&nbsp;
                  <select onChange={(event) => handleObjActivate(event)}>
                  <option value="">Choose a region</option>
                      {
                          regionList.map((item)=>(
                              <option 
                                  key={item.id} 
                                  value={item.id}
                                  name={item.name}
                                  description={item.description}
                                  latitude={item.latitude}
                                  longitude={item.longitude}
                              >{item.name}</option>
                          ))
                      }
                  </select>
                </div>   
                <div>
                  <button className="tool-btn-save" onClick={() => handleActiveConfirm()}>Confirm</button>
                </div>    
                    
                    
              </div>
              <h5>ACTIVATE REGION</h5>
              <div className="regioPop-div-listVisitRegion">
                  
              </div>
            </div>
        </div>
    </>
  )
}
