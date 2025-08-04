import { useContent } from "../../context/ContentContext"

export default function Columns() {
  const {setPop} = useContent();
  const handleCloseClick = () => {
    setPop({
      frame:false,
      name:''
    })
  }
  return (
    <>
        <div className="columns-pop">
        <h4>COLUMNS <button className="tool-btn-cancel" onClick={() => handleCloseClick()}>CLOSE</button></h4>
            <></>
        </div>
    </>
  )
}
