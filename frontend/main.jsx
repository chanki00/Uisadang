import React from 'react'
import ReactDOM from 'react-dom/client'

const App = () => (
  <div style={{ textAlign: 'center', marginTop: '100px' }}>
    <h1>🎉 의사당 시스템이 정상 작동 중일까?</h1>
    <p>이 화면이 보인다면 프론트엔드가 정상적으로 배포된 걸까...?</p>
  </div>
)

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
