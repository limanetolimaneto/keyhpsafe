import { useContent } from "../../context/ContentContext"

export default function Incidents() {
  const {setPop} = useContent();
  const handleCloseClick = () => {
    setPop({
      frame:false,
      name:''
    })
  }
  return (
    <>
        <div className="incidents-pop">
        <h4>INCIDENTS <button className="tool-btn-cancel" onClick={() => handleCloseClick()}>CLOSE</button></h4>
            <></>
        </div>
    </>
  )
}
