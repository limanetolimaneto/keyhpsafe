import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../context/ContentContext";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import ZoneMap from '../../maps/ZoneMap';

export default function Zones() {
    const { user,setRegionActive, regionActive,  token } = useAuth();
    const { setPop, setMenu,setNotification } = useContent();
    const [allZones, setAllZones] = useState(() => {
        const region = regionActive[0];
        try {
          return typeof region?.zones === 'string' ? JSON.parse(region.zones) : region?.zones || null;
        } catch (e) {
          console.error("Erro ao parsear zonas na inicialização:", e);
          return null;
        }
      });
    
    
    
    const activeId = regionActive.map((val) => val.id);
    const [regionList, setRegionList] = useState([]);
    
    const handleSave = async() => {
        // console.log(user)
        try{
            const response = await axios.put(`http://getdata.local/api/region/${activeId}`, 
                    {
                    zones: JSON.stringify(allZones),
                  },
                  {
                    params: { db_name: user.db_name },
                    headers: {
                      "Content-Type": "application/json",
                      "Authorization": `Bearer ${token}`,
                    }
                  }
                );
                // console.log(response.data)
                if(response.status==200){
                    setRegionActive([response.data.content[2]]);
                    setNotification({
                        frame:true,
                        title:'Regions Updated Successfully',
                        message:`The region ${response.data.content[0]} was updated`
                    })
                }
        } catch (error) {
            if (error.response && error.response.status !== 200) {
                setNotification({
                    frame:true,
                    title: error.response.data.message,
                    message: error.response.data.content
                })
            }
        }
    } 
    const handlePopClick = (nameFrame) => {
        setPop({
            frame: true,
            name: nameFrame
        });
    };

    useEffect(() => {
        const data = async () => {
            try {
                const response = await axios.get('http://getdata.local/api/region', {
                    params: { db_name: user.db_name },
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });
                setRegionList(response.data.content);
                if (response.data.content.visitors) {
                    countVisitor.push(true, response.data.content.visitors.split('|').length);
                }
            } catch (error) {
                console.error('Erro ao buscar as regiões:', error);
            }
        };
        data();
    }, []);

    return (
        <>
            <h4>ZONES</h4>
            <div className="list-grid">
                <div className="list-left">
                    <br /><br />
                    <div className="regionMap">
                        <ZoneMap allZones={allZones} setAllZones={setAllZones}/>
                    </div>
                </div>

                <div className="list-right">
                    <br />
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('listRegion')}>LIST</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newRegion')}>ADD NEW</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editRegion')}>EDIT</button>
                    <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteRegion')}>DELETE</button>
                    <button type='button' className="btn-nav-active">ZONES</button>
                    <br /><hr /><br />
                    <button className="tool-btn-save" onClick={() => handleSave()}>SAVE</button>
                    <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                    <br /><hr /><br />
                </div>
            </div>
        </>
    );
}
