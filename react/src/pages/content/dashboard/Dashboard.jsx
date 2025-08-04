import { useEffect, useState } from "react";
import axios from "axios";
import React from "react";
import { useNavigate } from 'react-router-dom';

export default function Dashboard(){
  // == REACT HOOKS =================================== 
  const navigate = useNavigate();

  // == OBJECT USED TO DISPLAY PROJECT ON THE DASHBOARD == //
  // ======================================================== //
  // == INITIAL DISPLAY STATES ================================== //
  const [show, setShow] = useState(0);
  const [proList, setProList] = useState([]);
  const [regionList, setRegionList] = useState([]);
  const [pro, setPro] = useState({
    id:'',
    projectname:'',
    projectdescription:'',
    administrator:''
  });

  const getPublicRegion = async() => {
    try {
      const response = await axios.get('http://getdata.local/api/dashboard/public-region/search',{
        params: {project:pro},
        headers:{  
          "Content-Type": "application/json",
          // "Authorization": `Bearer ${token}`
        }
      });
      // console.log(response.data)
      setRegionList(response.data.content);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSetPro = async(id) => {
    const selectedProject = proList.find(project => project.id == id);
    if (selectedProject) {
      setPro(selectedProject);
    }
    (show === id) ? setShow(0) : setShow(id);
  };
  // ======================================================== //
  // ======================================================== //

  // ======================================================== //
  // == DEFINED DISPLAY STATES ================================= //
  const [panel, setPanel] = useState(false);

  const handleSetView = async(id) => {
    setPanel(!panel);
  };

  const handleExit = () => {
    setPanel(false);
    setShow(0);
  };
  // ======================================================== //
  // ======================================================== //

  // ======================================================== // 
  // == LOADS THE LIST OF PROJECTS FROM THE PLATFORM ===== //
  useEffect(() => {
    const data = async() => {
      const response = await axios.get('http://getdata.local/api/dashboard/projects',{
        headers:{  
          "Content-Type": "application/json",
          // "Authorization": `Bearer ${token}`
        }
      });
      if(response.status === 200){
        setProList(response.data.content);
      }
    };
    data();
  }, []);
  // ======================================================== // 
  // ======================================================== // 
        
  // =========================================================================== //
  // == TRIGGER getPublicRegion FUNCTION WHEN pro STATE CHANGES //
  useEffect(() => {
    if (pro.id !== '') {
      getPublicRegion();
    }
  }, [pro]);
  // =========================================================================== //

  return(
    <>
      <div className="dashboard-body">
        {(panel === false) && 
          <>
            <div className='dashboard-panel-top'>
              <div></div>
              <div>
                <label>DASHBOARD</label> 
              </div>
              <div>
                <button onClick={() => navigate('/')}>EXIT</button>
              </div>
            </div>
            <div className="dashboard">
              <table>
                <thead>
                  <tr>
                    <th>PROJECT NAME</th>
                    <th>DESCRIPTION</th>
                    <th>ADMINISTRATOR</th>
                    <th>&nbsp;</th>
                  </tr>
                </thead>
              </table>
              <div className="dashboard-project-scroll">
                <table>
                  <tbody>
                    {proList.map((item) => (
                      <React.Fragment key={item.id}>
                        <tr>
                          <td>{item.projectname}</td>
                          <td>{item.projectdescription}</td>
                          <td>{item.administrator}</td>
                          {(show !== item.id) && 
                            <td><button onClick={() => handleSetPro(item.id)}>{'>>'}</button></td>                                                
                          }    
                          {(show === item.id) && 
                            <td><button onClick={() => handleSetPro(item.id)}>{'<<'}</button></td>
                          }
                        </tr>
                        {
                          (show === item.id && regionList.length > 0) && 
                          regionList.map((val) => (
                            <tr key={val.id}>
                              <td colSpan='3'>
                                <label>
                                  <b>PROJECT </b>{val.project_name} 
                                </label> &nbsp;&nbsp;&nbsp;&nbsp;
                                <label>
                                  <b>REGION</b>  {val.region_name}
                                </label>
                              </td>
                              <td>
                                <button 
                                  style={{ fontSize: '8px', backgroundColor: 'green' }} 
                                  onClick={() => handleSetView(val.id)}
                                >
                                  {'<<'}
                                </button>
                              </td>
                            </tr>
                          ))
                        }
                        {
                          (show === item.id && regionList.length === 0) && 
                          <tr>
                            <td colSpan='4'>
                              <label>NO PUBLIC REGIONS</label> <br />
                            </td>
                          </tr>
                        }    
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        }
        {(panel === true) &&
          <>
            <div className='dashboard-panel-top'>
              <div></div>
              <div>
                <label>DASHBOARD</label> 
              </div>
              <div>
                <button onClick={() => handleExit()}>BACK TO PROJECTS</button>
              </div>
            </div>
            <div className="dashboard-panel">
              dados
            </div>
          </>
        }
      </div>
    </>
  );
}
