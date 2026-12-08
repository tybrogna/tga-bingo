import { render } from 'preact'
import { useRoute } from 'preact-iso'
import { Cropt } from 'cropt'
import { useState, useEffect, useRef } from 'preact/hooks'
import { signal } from '@preact/signals'
import { $, $$$, delay } from '../../js/functionhider.js'
import TopMenuBar from './TopMenuBar.jsx'

import '../styles/tileViewer.scss'

function AdminEditTiles(props) {
    let [ tileUploaded, setTileUploaded ] = useState(0)

    return (
        <div class="noms-container">
            <title>ADMIN // Tiles</title>
            <TopMenuBar />
            <div>
                <label>admin password</label>
                <input type='text' id='admin-password' />
            </div>
            <TileEditor eventYear={props.eventYear} eventName={props.eventName}
                tileUploaded={tileUploaded} setTileUploaded={setTileUploaded} />
            <TileAdder eventYear={props.eventYear} eventName={props.eventName} 
                tileUploaded={tileUploaded} setTileUploaded={setTileUploaded} />
        </div>
    )
}

function TileEditor(props) {
    let { eventName, eventYear } = props
    let [ viewerData, setViewerData ] = useState([])

    useEffect(async () => {
        let eventTilesRaw, eventTiles
        if (eventName != undefined && eventYear != undefined) {
            eventTilesRaw = await fetch(`/api/getAllTiles/${eventName}/${eventYear}`)
        } else {
            eventTilesRaw = await fetch(`/api/getAllTiles/active`)
        }
        eventTiles = await eventTilesRaw.json()
        setViewerData(eventTiles)
    }, []) // happen only once

    useEffect(async () => {
        if (props.tileUploaded == 0) {
            return
        }
        let eventTilesRaw, eventTiles
        if (eventName != undefined && eventYear != undefined) {
            eventTilesRaw = await fetch(`/api/getAllTiles/${eventName}/${eventYear}`)
        } else {
            eventTilesRaw = await fetch(`/api/getAllTiles/active`)
        }
        eventTiles = await eventTilesRaw.json()
        setViewerData(eventTiles)
    }, [props.tileUploaded])

    let deleteTiles = async (e) => {
        let deleteData = {}
        deleteData.ids = []
        let delEle = e.target.parentElement
        delEle.querySelectorAll('.view-grid').forEach(t => deleteData.ids.push(t.getAttribute('name')))
        deleteData.password = $('#admin-password').value
        let deleteRes = await fetch('/api/deleteTiles', {
            method: 'post',
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(deleteData)
        })
        let didDelete = await deleteRes.json()
        if (didDelete) {
            delEle.remove()
        }
    }

    let updateTile = async (e) => {
        let tile = e.target.parentElement.parentElement
        let saveData = {}
        saveData.id = tile.getAttribute('name')
        saveData.title = tile.querySelector('.tile-title-input').value
        saveData.description = tile.querySelector('.tile-description-input').value
        saveData.password = $('#admin-password').value
        let updateRes = await fetch('/api/updateTile', {
            method: 'post',
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(saveData)
        })
    }

    return (
        <>
        {viewerData.map(tileData => {
            if (tileData.length > 0) {
                return (
                    <>
                    <div class='linked-tile-binding'>
                        <input type='button' value='delete' onClick={deleteTiles} />
                        {tileData.map(tile => <TileViewerSingleRow tileData={tile} update={updateTile} />)}
                    </div>
                    </>
                )
            } else {
                return (
                    <>
                    <div class='single-tile-binding'>
                        <input type='button' value='delete' onClick={deleteTiles} />
                        <TileViewerSingleRow tileData={tileData} update={updateTile} />
                    </div>
                    </>
                )
            }
        })}
        </>
    )
}

function TileViewerSingleRow(props) {
    let tile = props.tileData
    // todo add button to update
    // make 
    return (
        <div class='view-grid' name={tile.id}>
            <img class='img-in-view' src={'/uploads/' + tile.img_loc} onclick={toggleImageZoom} />
            <div class='tile-viewer-text'>
                <input class='tile-title-input' type='text' value={tile.title} />
                <textarea class='tile-description-input' value={tile.description} />
                <input class='tile-update-button' type='button' value='update' onClick={props.update} />
                {/* <div class='tile-viewer-text-title'>
                    {props.tileData.title}
                </div>
                <div class='tile-viewer-text-description'>
                    {props.tileData.description}
                </div> */}
            </div>
        </div>
    )
}

function TileAdder(props) {
    let cropt1 = useRef(null)
    let cropt2 = useRef(null)
    let cropt3 = useRef(null)
    let [ hasImage1, setHasImage1 ] = useState(false)
    let [ hasImage2, setHasImage2 ] = useState(false)
    let [ hasImage3, setHasImage3 ] = useState(false)
    let [ count1, setCount1 ] = useState(0)
    let [ count2, setCount2 ] = useState(0)
    let [ count3, setCount3 ] = useState(0)
    let title1 = useRef(null)
    let title2 = useRef(null)
    let title3 = useRef(null)
    let description1 = useRef(null)
    let description2 = useRef(null)
    let description3 = useRef(null)

    let upload = async (e) => {
        let formData = new FormData()
        formData.append('eventName', props.eventName)
        formData.append('eventYear', props.eventYear)
        formData.append('isFree', $('.is-free-checkbox'))
        // is free
        if (hasImage1) {
            formData.append('images', await cropt1.current.toBlob(400, 'image/webp', .6))
            formData.append('title1', title1.current.value)
            formData.append('description1', description1.current.value)
        }
        if (hasImage2) {
            formData.append('images', await cropt2.current.toBlob())
            formData.append('title2', title2.current.value)
            formData.append('description2', description2.current.value)
        }
        if (hasImage3) {
            formData.append('images', await cropt3.current.toBlob())
            formData.append('title3', title3.current.value)
            formData.append('description3', description3.current.value)
        }
        formData.append('password', $('#admin-password').value)
        let uploadRes = await fetch('/api/SubmitTile', {
            method: 'post',
            body: formData
        })
        let upload = uploadRes.json()
        if (upload) {
            props.setTileUploaded(tu => tu + 1)
            reset()
        }
    }

    let reset = (e) => {
        setCount1(count1 + 1)
        setCount2(count2 + 1)
        setCount3(count3 + 1)
        title1.current.value = ''
        title2.current.value = ''
        title3.current.value = ''
        description1.current.value = ''
        description2.current.value = ''
        description3.current.value = ''
    }

    return (
        <>
        <div class='add-grid'>
            <TileAdderBox cropt={cropt1} title={title1} description={description1}
                hasImage={hasImage1} setHasImage={setHasImage1} 
                count={count1} setCount={setCount1} />
            <TileAdderBox cropt={cropt2} title={title2} description={description2}
                hasImage={hasImage2} setHasImage={setHasImage2} 
                count={count2} setCount={setCount2} />
            <TileAdderBox cropt={cropt3} title={title3} description={description3}
                hasImage={hasImage3} setHasImage={setHasImage3}
                count={count3} setCount={setCount3} />
        </div>
        <input type='button' class='spacer' onClick={upload} value='upload' />
        <input type='button' class='spacer'onClick={reset} value='reset' />
        <input type='checkbox' class='spacer' id='is-free-checkbox' /> <label>is free</label>
        </>
    )
}

function TileAdderBox(props) {
    let imgLoc = useRef(null)
    let [ isDragging, setIsDragging ] = useState(false)

    useEffect(async () => {
        props.cropt.current = new Cropt(imgLoc.current, {
            viewport: {
                width:375, height:375
            },
            zoomerInputClass: 'alt-zoom'
        })

        return () => props.cropt.current.destroy()
    }, [props.count])

    let loadImage = async (img) => {
        if (!img || !isAPicture(img) || img.size >= 4999999) {
            //display warning
            return
        }
        if (!isAPicture(img)) {
            //display warning
            return
        }
        if (img.size >= 4999999) {
            //display warning
            return
        }

        let url = URL.createObjectURL(img)
        await props.cropt.current.bind(url)
        URL.revokeObjectURL(url)
        props.setHasImage(true)
    }

    let drop = (e) => {
        e.preventDefault()
        setIsDragging(false)
        loadImage(e.dataTransfer.files[0])
    }

    let dragOver = (e) => {
        e.preventDefault()
        setIsDragging(true)
    }

    let dragLeave = (e) => {
        e.preventDefault()
        setIsDragging(false)
    }

    let dropClasses = 'drop-zone'
    if (isDragging) {
        dropClasses += ' drag-over'
    }

    return (
        <div>
            <div class={dropClasses} onDrop={drop} onDragOver={dragOver} onDragLeave={dragLeave}>
                <div key={props.count} ref={imgLoc}></div>
                <input class='alt-zoom' type='file' accept="image/*" onChange={(e) => loadImage(e.target.files[0])} />
            </div>
            <div>
                <input ref={props.title} type='text' class='tile-title-input' />
                <textarea ref={props.description}></textarea>
            </div>
        </div>
    )
}

function isAPicture(file) {
    return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
}

export function compressAllImages() {
    let imgEles = document.querySelectorAll('#tile-list-zone img')
    imgEles.forEach(imgEle => {
        compressImage(imgEle)
    })
}

function toggleImageZoom(event) {
    if (event.target.classList.contains('img-in-view')) {
        expandImage(event.target)
    } else if (event.target.classList.contains('img-in-view-zoom')) {
        compressImage(event.target)
    }
}

function expandImage(imgEle) {
    imgEle.classList.remove('img-in-view')
    imgEle.classList.add('img-in-view-zoom')
}

function compressImage(imgEle) {
    imgEle.classList.remove('img-in-view-zoom')
    imgEle.classList.add('img-in-view')
}

export default function() {
    let eventName = useRoute().params.eventName
    let eventYear = useRoute().params.eventYear // i guess its fine :)
    render(<AdminEditTiles eventYear={eventYear} eventName={eventName} />, document.body)
}