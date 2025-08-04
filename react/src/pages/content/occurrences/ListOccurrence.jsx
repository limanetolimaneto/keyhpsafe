import { useContent } from "../../../context/ContentContext"



export default function ListOccurrence(){
    const {setPop} = useContent();
    const handlePopClick = (nameFrame) => {
        setPop({
            frame:true,
            name:nameFrame
        })
    }
    return(
        <>
            <h4>LIST OCCURRENCE</h4>
            <div className="list-grid">            
                <div className="list-left">
                    
                  
                    
                </div>
                <div className="list-right">
                    <button className="tool-btn-refresh">REFRESH</button>
                    <button className="tool-btn-filters" onClick={() => handlePopClick('filters')}>ALL FILTERS</button>
                    <button className="tool-btn-show-hide-col" onClick={() => handlePopClick('columns')}>COLUMNS</button>
                    <button className="tool-btn-incident" onClick={() => handlePopClick('incidents')}>LIST INCIDENTS</button>
                    <button className="tool-btn-region" onClick={() => handlePopClick('regions')}>LIST/SET REGION</button>
                </div>
            </div>       
        </>          
    )
}