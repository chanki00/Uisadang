// meeting.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import './meeting.css'
import OpenVidu from './Openvidu.tsx'

const Meeting = () => {
  return (
    <React.StrictMode>
      <OpenVidu />
    </React.StrictMode>
  )
}

export default Meeting

