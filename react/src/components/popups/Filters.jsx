import { useContent } from "../../context/ContentContext"

export default function Filters() {
  const {setPop} = useContent();
  const handleCloseClick = () => {
    setPop({
      frame:false,
      name:''
    })
  }
  return (
    <>
        <div className="filters-pop">
        <h4>FILTERS <button className="tool-btn-cancel" onClick={() => handleCloseClick()}>CLOSE</button></h4>
            <></>
        </div>
    </>
  )
}

