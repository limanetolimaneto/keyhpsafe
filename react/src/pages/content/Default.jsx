import { useEffect, useState, useRef } from "react"
import { useContent } from "../../context/ContentContext";
import { motion } from "framer-motion";

export default function Default(){
    const {shup, setShup, startGuidance, setStartGuidance} = useContent();
    const[guidanceText, setGuidanceText] = useState([]);
    
    const [newsFeed, setNewsFeed] =   useState([])
    const importNews = async() => {
        const proxy = 'https://api.allorigins.win/raw?url=';
        // const feedUrl = 'https://capetimes.co.za/rss/capetimes/news/';
        const feedUrl =  'https://www.dailymaverick.co.za/section/maverick-news/feed/'; 
        const feedSumary =  'https://www.dailymaverick.co.za/feed/summaryengine' 
        try {
            const resp = await fetch(proxy + encodeURIComponent(feedUrl));
            const text = await resp.text();
            const parser = new DOMParser()
            const xml = parser.parseFromString(text, "text/xml");
            const items = xml.querySelectorAll("item")
            let titles = [];
            items.forEach(element => {
                const item =  element.querySelector("title").textContent;
                titles.push(item)
                
            })
            setNewsFeed(titles.join(" • • • "))
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(()=>{
        importNews()
    },[])

    useEffect(() => {
        setStartGuidance(Math.floor(Math.random() * 19))
        fetch('/guidance.json')
        .then(resp => resp.json())
        .then(dados => setGuidanceText(dados))
    },[])
    return(
        <>
            <div className="welcome-display">
                <div className="whole-grid-default">
                    <div className="default-left">

                    </div>
                    <div className="default-center">
                        <div>
                            <div className={(shup)?'div-alert-1':'div-alert-false'}>
                                Be careful when describing people or events. 
                                In South African law, making offensive or insulting statements may be a criminal offense (Crimen Injuria). 
                                Always report truthfully and avoid defamatory language.<br />
                                <button className='btn-shup' onClick={() => setShup(!shup)}>SHUP SHUP</button>
                            </div>
                            <div className={(!shup)? 'div-alert-2' : 'div-alert-false'}>
                                <i className='alert-title'>GUIDANCE</i><br />
                                <p style={{paddingLeft:'20px',paddingBottom:'20px'}}>{guidanceText[startGuidance]}</p>
                            </div>
                        </div>
                        <div className="news-feed">     
                            <label>www.dailymaverick.co.za</label> 
                            
                            <motion.div
                                initial={{ x: '75%' }} 
                                animate={{ x: '-100%' }}      
                                transition={{ duration: 60, ease: 'easeOut' }}
                                style={{
                                    display: "inline-block",
                                    whiteSpace: "nowrap",
                                    width: '100%',
                                    color:'grey'
                                }}
                                >
                                <p>
                                    {newsFeed}
                                </p>
                            </motion.div>
                        </div>
                    </div>
                    <div className="default-right">

                    </div>
                </div>
               
                    
            </div>
        </>
    )
}