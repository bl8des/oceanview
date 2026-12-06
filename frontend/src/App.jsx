import { Routes, Route } from 'react-router-dom';
import Login from './Login.jsx'
import Dashboard from './Dashboard.jsx'
import MainBlock from './MainBlock.jsx'
import './App.css'
import { ViewTransition } from 'react'
import Notifications from './Notifications.jsx';
import Members from './Members.jsx'

function App() {

  return (
    <>
      <ViewTransition>
        <Routes>
          <Route path="/" element = {
            <>
              <MainBlock />
            </>} />
          <Route path="/login" element = {<Login />} />
          <Route path="/dashboard" element = {<Dashboard />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/members" element = {<Members />} />
        </Routes>
      </ViewTransition>
    </>

  )
}

export default App
