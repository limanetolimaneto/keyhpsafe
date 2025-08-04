import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCube, Pagination } from 'swiper/modules';
import { loginUtil } from '../utils/loginUtil';
import { useAuth } from '../context/AuthContext';
import axios from "axios";

import 'swiper/css';
import 'swiper/css/effect-cube';
import 'swiper/css/pagination';

// This component displays the landing page of the app
// Users can either log in or access the dashboard without authentication
const Home = () => {
  const [error, setError] = useState('');
  const [btnLog, setBtnLog] = useState(false);
  const { login, user, token, setToken, setRegionActive } = useAuth();
  const navigate = useNavigate();

  // Stores login form data
  const [emailPass, setEmailPass] = useState({
    email : '',
    password : '',
    dbname:''
  });

  // Updates login form state on input change
  const handleChange = (event) => {
    const { name, value } = event.target;
    setEmailPass((data) => ({
      ...data,
      [name]: value,
    }));
  };

  // Stores mapped projects from API
  const [projects, setProjects] = useState([]);

  // Fetches database/project options after email input is filled
  const handleMap = async () => {
    if (emailPass.email) {
      try {
        const response = await axios.get(`http://getdata.local/api/map?email=${emailPass.email}`, {
          headers: {
            "Content-Type": "application/json",
            // "Authorization": `Bearer ${token}` // Uncomment if needed
          }
        });

        if (response.status === 200) {
          setProjects(response.data.content);
        } else {
          navigate('/');
          setBtnLog(true);
          setError(response.status);
        }

      } catch (error) {
        console.error("Error fetching project mappings:", error);
        navigate('/');
        setBtnLog(true);
        setError(error.status);
      }
    }
  };

  // Updates selected database/project name from dropdown
  const handleProject = (event) => {
    const { name, value } = event.target;
    setEmailPass((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handles user login process
  const handleLogin = async () => {
    const status = await loginUtil(emailPass, { login, setToken });

    if (status === 201) {
      navigate('/desktop');
      
      // setRegionActive(user.region); // Optional: set user region after login
    } else {
      navigate('/');
      setBtnLog(true);
      setError(status);
    }
  };

  // Resets login error state
  const handleLogError = () => {
    setBtnLog(false);
    emailPass.email = '';
    emailPass.password = '';
  };

  return (
    <div className="background">

      {/* App logo */}
      <img src="http://getdata.local/storage/image/keyhpsafe_logo.png" alt="getdata" />

      {/* Access dashboard directly */}
      <div className='login'>
        <p className='dashboard-home-btn'>
          <button onClick={() => navigate('/dashboard')}>DASHBOARD</button>
        </p>
      </div>

      {/* Login form */}
      <div className='login'>
        <p>
          <input
            type='email'
            name='email'
            onChange={handleChange}
            onBlur={handleMap}
            value={emailPass.email}
            placeholder='EMAIL'
          />
        </p>
        <p>
          <select
            name="dbname"
            onChange={handleChange}
            onBlur={handleProject}
          >
            {projects && projects.map((item, index) => (
              <option key={index} value={item.dbname}>
                Project: {item.project} | Ownership: {item.ownership}
              </option>
            ))}
          </select>
        </p>
        <p>
          <input
            type='password'
            name='password'
            onChange={handleChange}
            value={emailPass.password}
            placeholder='PASSWORD'
          />
        </p>
        <p>
          <button onClick={handleLogin}> LOG IN </button>
        </p>
      </div>

      {/* Swiper messages - optional promotional content */}
      {/*
      <div className='adv'>
        <Swiper
          effect={'cube'}
          grabCursor={true}
          cubeEffect={{
            shadow: true,
            slideShadows: true,
            shadowOffset: 20,
            shadowScale: 0.94,
          }}
          pagination={true}
          modules={[EffectCube, Pagination]}
        >
          <SwiperSlide>
            <div className='text'>
              SAFETY<br/><br/>IS NOT A PRIVILEGE<br/><br/>IT'S A<br/><br/>RIGHT
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className='text'>
              SECURITY SERVICES<br/><br/>MUST BE<br/><br/>TRANSPARENT
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className='text'>
              YOUR ATTENTION TO<br/><br/>LOCAL SECURITY<br/><br/>MAKES A DIFFERENCE
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className='text'>
              GETDATA<br/><br/>A VOICE FOR YOUR<br/><br/>NEIGHBORHOOD
            </div>
          </SwiperSlide>
        </Swiper>
      </div>
      */}

      {/* Login error message */}
      <div className={btnLog === false ? 'log-true-div' : 'log-false-div'}>
        <h2>ERROR</h2>
        <h4>error code {error}</h4>
        <button className='btn-log' onClick={handleLogError}>OK</button>
      </div>

    </div>
  );
};

export default Home;
