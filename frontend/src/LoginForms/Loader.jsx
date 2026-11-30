import { useState } from "react"

export default function Loader(props) {
    const [isFrozen, setIsFrozen] = useState(false);

    return(
        <>  
            <div style={{fontSize:"2rem",
            alignSelf:"center"}}>{props.text}</div>
        </>
    )
}