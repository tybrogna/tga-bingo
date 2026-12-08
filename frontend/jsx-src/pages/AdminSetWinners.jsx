import { $, $$$, range, checkMobile, objIsEmpty, delay, elementExists } from "../../js/functionhider.js"
import { useState, useEffect, useRef } from 'preact/hooks'
import { render } from 'preact'
import TopMenuBar from './TopMenuBar.jsx'

import '../styles/nominees.scss'

function NomineesSkeleton(props) {
    let mobile = props.mobile
    let [ officialNominees, setOfficialNominees ] = useState([])
    let [ officialWinners, setOfficialWinners ] = useState({})
    let selectionsRef = useRef({})

    useEffect(async () => {
        let officialNomsRes = await fetch('/api/officialNominees/')
        let onoms = await officialNomsRes.json()
        if (onoms.length == 0) {
            return
        }

        let nomineeGamesIds = []
        onoms.forEach(on => 
            nomineeGamesIds = [...nomineeGamesIds, on.game_ids.filter(gid => gid != null)])
        nomineeGamesIds = [...new Set(nomineeGamesIds)] // unique games only
        let officialDetailsRes = await fetch('/api/igdb/games/id/' + nomineeGamesIds.toString())
        let officialDetails = await officialDetailsRes.json()
        onoms.forEach(on => {
            let fullGames = []
            on.game_ids.forEach(gid => fullGames.push(officialDetails.find(g => g.id == gid)))
            on.game_ids = fullGames
            // allRevealed = allRevealed && on.revealed
        })

        let initial = {}
        onoms.forEach(o => {
            if (o.winner != null) {
                initial[o.category_id] = o.winner
            }
        })

        selectionsRef.current = initial
        setOfficialWinners(initial)
        setOfficialNominees(onoms)
    }, [])

    let selectByClaude = (catId, gameId) => {
        selectionsRef.current = { ...selectionsRef.current, [catId]: gameId }
        setOfficialWinners(selectionsRef.current)
    }

    let mainClasses = mobile ? 'container-mobile' : "noms-container widener"
    let contentClasses = mobile ? "" : "shell pl-1 pr-1"
    let flexClass = mobile ? '' : 'flex'
    let nomineesBoxClasses = mobile ? 'nominees-box-mobile': 'nominees-box'

    return (
    <div id='new-main' class={mainClasses}>
        <title>ADMIN // Winners</title>
        <TopMenuBar />
        <div class={flexClass}>
            <LeftSide mobile={mobile} />
            <>
            <div>
                <div class={nomineesBoxClasses}>
                    {officialNominees.map(n => 
                        <NomineesRoll category={n} selectedGame={officialWinners[n.category_id]} select={selectByClaude} mobile={mobile} />
                    )}
                </div>
            </div>
            </>
        </div>
    </div>
    )
}

function LeftSide(props) {
    let [ selectedTab, setSelectedTab] = useState(0)
    let tabs = [useRef(null)]

    let tabsClass = 'tab-buttons'
    let switcherClass = 'tab-switcher'
    let tabContentClass = 'tab-content'
    if (props.mobile) {
        tabsClass += '-mobile'
        switcherClass += '-mobile'
        tabContentClass += '-mobile'
    }

    useEffect(() => {
        let tabEles = $$$('.' + tabsClass + ' span')
        tabs.forEach((tab, idx) => {
            if (idx == selectedTab) {
                tabEles[idx].classList.add('tab-selected')
                tabEles[idx].classList.remove('tab-unselected')
                tab.current.style = 'display: block'
            } else {
                tabEles[idx].classList.remove('tab-selected')
                tabEles[idx].classList.add('tab-unselected')
                tab.current.style = 'display: none'
            }
        })
    }, [selectedTab])

    return (
    <div>
        <div class={tabsClass}>
            <span onClick={e => setSelectedTab(0)}>REUSED ASSETS</span>
        </div>
        <div class={switcherClass}>
            <div class={tabContentClass} ref={tabs[0]}>
                <InstructionsRoll mobile={props.mobile}/>
            </div>
        </div>
    </div>

    )
}

function InstructionsRoll(props) {
    let scoreRollClass = 'score-roll-info-box'
    if (props.mobile) {
        scoreRollClass += '-mobile'
    }

    return (
    <div class={scoreRollClass}>
        <input type='text' id='password-box' /> <label>admin password</label>
        <input type='button' value='save winners' onClick={save} />
        <input style='margin-top:3em;color:pink;' type='button' value='lock categories' onClick={lockWinners} />
    </div>
    )
}

function NomineesRoll(props) {
    let selectWinner = (gameId) => {
        if (props.revealed) {
            return
        }
        props.select(props.category.category_id, gameId)
    }

    let Fill = () => range(6).map(idx => {
        let g = props.category.game_ids[idx]
        if (g != undefined) {
            return <GameBox
                game={g} position={idx} selected={g.id == props.selectedGame}
                pick={() => selectWinner(g.id)} categoryLocked={props.category.locked}
                mobile={props.mobile}/>
        } else {
            return <Bookend position={idx} mobile={props.mobile} locked={props.category.locked} />
        }
    })

    let nomRollClasses = 'nominee-roll'
    let gridClasses = 'game-grid'
    let headerClasses = 'category-header'
    if (props.mobile) {
        nomRollClasses += '-mobile'
        gridClasses += '-mobile'
        headerClasses += '-mobile'
    }

    return (
        <div class={nomRollClasses} name={props.category.category_id}>
            <div class={headerClasses} style='margin:5px'>
                {props.category.name}
            </div>
            <div class={gridClasses} onDragOver={e => e.preventDefault()} >
                <>
                {Fill()}
                </>
            </div>
        </div>
    )
}

function Bookend(props) {
    let glyph = '-'
    let bookendClasses = 'bookend-locked'

    if (props.mobile) {
        bookendClasses += '-mobile'
    }
    return (
    <div class={bookendClasses} position={props.position}>
        <div class='glyph'>{glyph}</div>
    </div>
    )
}

/**
 * Games that are in a nominee list. They have slightly different controls
 * @param {Object} props
 * @param {Object} game - contains named items: id, name, and igdb_cover_id
 * @param {Function} remove - deletes item from parent nominee list
 */
function GameBox(props) {
    let game = props.game
    let art = `https://images.igdb.com/igdb/image/upload/t_cover_big/${game.igdb_cover_id}.webp`
    let textEle = useRef(null)
    let imgEle = useRef(null)
    // let frameEle = useRef(null)

    let mouseOver = (e) => {
        textEle.current.style.visibility = 'visible'
        imgEle.current.style.opacity = '.33'
    }

    let mouseLeave = (e) => {
        textEle.current.style.visibility = 'hidden'
        imgEle.current.style.opacity = ''
    }

    let gameViewClasses = 'game-view'
    if (props.mobile) {
        gameViewClasses += '-mobile'
    }

    let selectedMarker = undefined
    if (props.selected) {
        gameViewClasses += ' official-selection'
        selectedMarker = ''
    }

    return (
    <>
    <div name={game.id} position={props.position} class={gameViewClasses} data-selected={selectedMarker} onClick={props.pick} onMouseOver={mouseOver} onMouseLeave={mouseLeave}>
        <div ref={textEle} class="game-title-text">
            {game.name}
        </div>
        <img ref={imgEle} class="game-cover" src={art} />
    </div>
    </>
    )
}

async function calculateScore(official) {
    let scoreObj = {
        total: 0,
        allCategoriesHaveGuessBonus: 0,
        allCategoriesHaveCorrectBonus: 0,
        perfectCategories: 0,
        categoryScores: {},
        gamesNominated: 0,
        correctPicks: 0
    }
    let frontrunners = {}
    official.forEach(on => {
         on.game_ids.forEach(g => {
            if (frontrunners[g] == undefined) {
                frontrunners[g] = 0
            }
            frontrunners[g] += 1
         })
    })
    frontrunners = Object.entries(frontrunners)
        .filter(([k,v]) => v >= 3)
        .map(([k,v]) => k)
    let guessRolls = document.querySelectorAll('.nominee-roll, .nominee-roll-mobile')
    let allCategoriesHaveGuess = true
    let minGuessBonus = 250
    let allCategoriesHaveCorrect = true
    let oneCorrectBonus = 250
    let perfectCategoryBonus = 250
    let unpopularGamePickMulti = .1
    let overPickMulti = .1
    guessRolls.forEach(cat => {
        let numCorrectInCategory = 0
        let curCategoryScore = 0
        let curUnpopMulti = 0
        let catId = cat.getAttribute('name')
        let officialRoll = official.find(o => o.category_id == catId)
        let picks = cat.querySelectorAll('.game-grid > div.game-view, .game-grid-mobile > div.game-view-mobile')
        picks.forEach(choice => {
            let choiceGameId = choice.getAttribute('name')
            let idxOfGuess = officialRoll.game_ids.findIndex(orgid => orgid == choiceGameId)
            if (idxOfGuess >= 0) {
                officialRoll.game_ids[idxOfGuess] = -1 //remove game from official so it cant be guessed again
                let guessScore = 50 + (10 * numCorrectInCategory)
                if (!frontrunners.includes(choiceGameId)) {
                    curUnpopMulti += unpopularGamePickMulti
                }
                numCorrectInCategory += 1
                curCategoryScore += guessScore
                choice.classList.add('correct-guess')
            } else {
                choice.classList.add('incorrect-guess')
            }

        })
        curCategoryScore *= 1 + curUnpopMulti
        scoreObj.gamesNominated += officialRoll.game_ids.length
        scoreObj.correctPicks += numCorrectInCategory

        if (numCorrectInCategory == officialRoll.game_ids.length) {
            curCategoryScore += perfectCategoryBonus
            scoreObj.perfectCategories += 1
        }

        let cap = Math.max(6, officialRoll.game_ids.length)
        if (picks.length > cap) { // minus 10% per pick over
            curCategoryScore *= 1 - ((picks.length - cap) * overPickMulti)
        }

        if (picks.length == 0) {
            allCategoriesHaveGuess = false
            allCategoriesHaveCorrect = false
        }

        if (curCategoryScore == 0) {
            allCategoriesHaveCorrect = false
        }

        scoreObj.categoryScores[catId] = Math.floor(curCategoryScore)
        scoreObj.total += curCategoryScore
    })

    if (allCategoriesHaveGuess) {
        scoreObj.allCategoriesHaveGuessBonus += minGuessBonus
        scoreObj.total += minGuessBonus
    }

    if (allCategoriesHaveCorrect) {
        scoreObj.allCategoriesHaveCorrectBonus += oneCorrectBonus
        scoreObj.total += oneCorrectBonus
    }

    return scoreObj
}

async function lockWinners() {
    let saveData = {}
    saveData.password = $('#password-box').value
    let cats = $$$('.nominee-roll, .nominee-roll-mobile')
    saveData.category_ids = []

    cats.forEach(cat => {
        saveData.category_ids.push(cat.getAttribute('name'))
    })
    saveData.lockCategories = true

    fetch('/api/saveOfficialWinners', {
        method: 'post',
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(saveData)
    })

}

async function save() {
    let saveData = {}
    saveData.password = $('#password-box').value
    let cats = $$$('.nominee-roll, .nominee-roll-mobile')
    saveData.selections = []

    cats.forEach(cat => {
        let saveRow = {}
        saveRow.id = cat.getAttribute('name')
        let pick = cat.querySelector('[data-selected]')
        if (pick) {
            saveRow.winner = pick.getAttribute('name')
            saveData.selections.push(saveRow)
        }
    })

    fetch('/api/saveOfficialWinners', {
        method: 'post',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(saveData)
    })

    // if (localStorage.getItem('id') != undefined) {
    //     saveData.userId = localStorage.getItem('id')
    //     fetch('/api/saveUserWinners', {
    //         method: 'post',
    //         headers: {
    //             "Content-Type": "application/json",
    //         },
    //         body: JSON.stringify(saveData)
    //     })
    // } else {
    //     localStorage.setItem('winnerSelections', JSON.stringify(saveData))
    // }
}

export default function() {
    render(<NomineesSkeleton mobile={checkMobile()}/>, document.body)
}
