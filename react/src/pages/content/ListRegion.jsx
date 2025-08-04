import { useEffect, useState } from "react";
import React from 'react';
import { useContent } from "../../context/ContentContext";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import RegionMap from '../../maps/RegionMap';
import { unlock } from '../../utils/unlockUtils';

export default function ListRegion() {
    const { setPop, setMenu } = useContent();
    const {user, token, regionActive, setRegionActive } = useAuth();
    const activeId = regionActive.map((val) => val.id);
    var countVisitor = [false, 0];
    const [regionList, setRegionList] = useState([]);
    const handlePopClick = (nameFrame) => {
        setPop({
            frame: true,
            name: nameFrame
        });
    };
    useEffect(()=>{
        // console.log(user)
        setRegionList(user.additional_regions)
    },[]);
    return (
        <>
            <h4>LIST REGION</h4>
            <div className="list-grid">
                {unlock(user, 'regions','list') &&
                    <div className="list-left">
                        <table className="regionTable">
                            <thead>
                                <tr>
                                    <th>ID</th><th>NAME</th><th>DESCRIPTION</th><th>ACTIVE</th>
                                </tr>
                            </thead>
                            <tbody>
                                {unlock(user, 'regions','list') &&
                                    regionList.map((item) => {
                                        if (item.id == activeId) {
                                            return (
                                                <tr key={item.id} style={{ backgroundColor: 'green', color: 'white' }}>
                                                    <td>{item.id}</td><td>{item.name}</td><td>{item.description}</td><td>TRUE</td>
                                                </tr>
                                            );
                                        } else {
                                            return (
                                                <tr key={item.id}>
                                                    <td>{item.id}</td><td>{item.name}</td><td>{item.description}</td><td>FALSE</td>
                                                </tr>
                                            );
                                        }
                                    })
                                }
                                {!unlock(user, 'regions','list') &&
                                        <tr style={{ backgroundColor: 'green', color: 'white' }}>
                                        <td>{user.region.id}</td><td>{user.region.name}</td><td>{user.region.description}</td><td>TRUE</td>
                                    </tr>
                                }
                                

                            </tbody>
                        </table>

                        <div className="regionMap">
                            <RegionMap />
                        </div>
                    </div>
                }
                {!unlock(user, 'regions','list') &&
                    <div className="info-text unlocked">
                        YOUR CURRENT ACCESS LEVEL DOES NOT INCLUDE THIS FEATURE
                    </div>
                }
                {unlock(user, 'regions','list') &&
                    <div className="list-right">
                        <br />
                        <button type='button' className="btn-nav-active">LIST</button>
                        {unlock(user, 'regions','create') &&
                            <button type='button' className="btn-nav-inactive" onClick={() => setMenu('newRegion')}>ADD NEW</button>
                        }
                        {unlock(user, 'regions','edit') &&
                            <button type='button' className="btn-nav-inactive" onClick={() => setMenu('editRegion')}>EDIT</button>
                        }
                        {unlock(user, 'regions','delete') &&
                            <button type='button' className="btn-nav-inactive" onClick={() => setMenu('deleteRegion')}>DELETE</button>
                        }
                        {unlock(user, 'regions','list_zones') &&
                            <button type='button' className="btn-nav-inactive" onClick={() => setMenu('zones')}>ZONES</button>
                        }
                        <br /><hr /><br />
                        <button className="tool-btn-cancel" onClick={() => setMenu('default')}>CANCEL</button>
                        <br /><hr /><br />
                        {/* If regions_ids contains multiple entries (i.e., array length > 1), 
                        default region switching functionality is triggered automatically */}
                        {(user.regions_ids.length>1) &&
                            <button className="tool-btn-region" onClick={() => handlePopClick('regions')}>SETTING</button>
                        }
                    </div>
                }
            </div>
        </>
    );
}
