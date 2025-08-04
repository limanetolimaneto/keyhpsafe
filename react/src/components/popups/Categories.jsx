import { useContent } from "../../context/ContentContext"

export default function Categories() {
    const {setPop} = useContent();
    const handleCloseClick = () => {
        setPop({
            frame:false,
            name:''
        })
    }
    return (
    <>
        <div className="categories-pop">
            <h4>CATEGORIES <button className="tool-btn-cancel" onClick={() => handleCloseClick()}>CLOSE</button></h4>
            <></>
        </div>
    </>
  )
}
