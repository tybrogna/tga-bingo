import { render } from 'preact'
import { LocationProvider, Router, lazy } from 'preact-iso'

import favicon from './img/favicon2.ico'

import './styles/main.scss'

const Home = lazy(() => import('./pages/Home.jsx'))
const BingoCard = lazy(() => import('./pages/BingoCard.jsx'))
const NewTile = lazy(() => import('./pages/newTile.jsx'))
const DbViewer = lazy(() => import('./pages/DbViewer.jsx'))
const Nominees = lazy(() => import('./pages/Nominees.jsx'))
const Winners = lazy(() => import('./pages/Winners.jsx'))
const AdminFillNominees = lazy(() => import('./pages/AdminFillNominees.jsx'))
const AdminEditTiles = lazy(() => import('./pages/AdminEditTiles.jsx'))
const AdminSetWinners = lazy(() => import('./pages/AdminSetWinners.jsx'))
const UserControl = lazy(() => import('./pages/UserControl.jsx'))

document.documentElement.dataset.year = new Date().getFullYear() % 4

let App = () => (
    <>
    <link rel="icon" href={favicon} />
    <LocationProvider>
        <Router>
            <Home path='/' />
            <BingoCard path='/bingo' />
            <BingoCard path='/bingo/:eventName?/:eventYear?' />
            <DbViewer path='/crudview' />
            <NewTile path='/newtile' />
            <UserControl path='/accounts' />
            <Nominees path='/nominees' />
            <Nominees path='/nominees/:eventName?/:eventYear?' />
            <Winners path='/winners' />
            <AdminFillNominees path='/adminNominees' />
            <AdminEditTiles path='/adminEditTiles' />
            <AdminEditTiles path='/adminEditTiles/:eventName?/:eventYear?' />
            <AdminSetWinners path='/adminSetWinners/' />
            <AdminSetWinners path='/adminSetWinners/:eventName?/:eventYear?' />
        </Router>
    </LocationProvider>
    </>
)

render(App(), document.querySelector('body'))
