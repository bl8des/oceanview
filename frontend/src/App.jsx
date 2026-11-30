import { Routes, Route } from 'react-router-dom';
import Login from './Login.jsx'
import Dashboard from './Dashboard.jsx'
import MainBlock from './MainBlock.jsx'
import './App.css'
import { ViewTransition } from 'react'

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
        </Routes>
      </ViewTransition>
    </>

  )
}

export default App
