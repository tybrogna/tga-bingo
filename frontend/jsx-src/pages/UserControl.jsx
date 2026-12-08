import TopMenuBar from './TopMenuBar.jsx'
import LoginWidget from '../components/LoginWidget.jsx'

import '../styles/userControl.scss'

export default function UserControl(props) {
    return (
        <>
        <title>TGA // User</title>
        <div id="main" className="container widener">
            <div id="content" className="shell pl-5 pr-5">
                <TopMenuBar />
                <LoginWidget />
            </div>
        </div>
        </>
    )
}
