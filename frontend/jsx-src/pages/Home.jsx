import TopMenuBar from './TopMenuBar.jsx'
import LoginWidget from '../components/LoginWidget.jsx'

import '../styles/home.scss'
import { TickImgs } from '../components/BingoTickImporter.jsx'

export default function Home() {
    return (
    <>
    <title>TGA DOT ZONE</title>
    <meta name="viewport" content="width=device-width, initial-scale=1neon.0" />
    <div id="main" className="container widener">
        <TopMenuBar />
        <div id="content" className="shell pl-5 pr-5">
            <LoginWidget />
            <div class='links'>
                <div class='link-card'>
                    <a href='/bingo'>
                        <img src={TickImgs.Correct}/>
                        <div>
                            PLAY BINGO (current: TGA 2026)
                        </div>
                    </a>
                </div>
                <div class='link-card'>
                    <a href='/bingo/the game awards/2025'>
                        <img src={TickImgs.Prev} />
                        <div>
                            PREVIOUS CARD
                        </div>
                    </a>
                </div>
                <div class='link-card'>
                    <a href='/nominees'>
                        <img src='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQN_vdlibCnMbPh3tsYfb4yXcsjM5ikyAjrzxKkCXhdHCQdbgd7paLGRG0&s=10' />
                        <div>
                            GUESS NOMINEES
                        </div>
                    </a>
                </div>
                <div class='link-card'>
                    <a href='/winners'>
                        <img src='https://i.redd.it/the-2024-game-awards-tga-trophy-v0-6shygv2n7m6e1.jpeg?auto=webp&s=4a4f003addb0ae26f4912ffca84b4fd62e76c71c' />
                        <div>
                            GUESS WINNERS
                        </div>
                    </a>
                </div>
            </div>
            {/* <a href='/newtile'>SUBMIT NEW TILE</a> */}
        </div>
    </div>
    </>
    )
}
