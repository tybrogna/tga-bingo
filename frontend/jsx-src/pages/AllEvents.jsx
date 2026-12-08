import TopMenuBar from './TopMenuBar.jsx'

import '../styles/home.scss'
import previousBingoImage from  '../img/correct25.png'
import bingoImage from  '../img/correct26.png'
import { useEffect } from 'react'

export default function AllEvents() {
    let [ events, setEvents ] = useState([])

    useEffect(async () => {
        let res = await fetch('/api/events')
    }, [])

    return (
    <>
        <title>TGA // EVENTS</title>
        <meta name="viewport" content="width=device-width, initial-scale=1neon.0" />
        <link rel="icon" href="../img/favicon25.ico" />
        <div id="main" className="container widener">
            <TopMenuBar />
            
        </div>
    </>
    )
}