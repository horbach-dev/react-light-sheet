import { useState } from 'react'
import BottomSheet from "./BottomSheet"
// @ts-ignore
import ReactLogo from './assets/react.svg'

function App() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
      }}
    >
      <button
        style={{ marginTop: '150px' }}
        onClick={() => setIsOpen(prev => !prev)}
      >
        Open modal
      </button>
      <BottomSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      >
        <Content />
      </BottomSheet>
    </div>
  )
}


function Content() {
  return (
    <div style={{
      padding: 16,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column'
    }}
    >
      <img
        alt="logo"
        src={ReactLogo}
        width="200px"
        style={{
          marginTop: '1rem',
          marginBottom: '1rem',
          filter: 'drop-shadow(0 0 3em #61dafbaa)'
        }}
      />
      <div style={{ fontSize: '1rem', fontFamily: 'sans-serif', maxWidth: '340px' }}>
        <p style={{ fontSize: '1.2rem', fontWeight: 800 }}>🪟 BottomSheet Component</p>
        <p>A simple customizable bottom sheet (modal drawer) for React that supports touch gestures. Optimized for mobile devices, but also works on desktop.</p>

        <p>🚀 Features</p>
        <p>📱 Touch drag support (swipe down to close)</p>
        <p>⚡ Smooth animations</p>
        <p>🧹 Optional header and content customization</p>
        <p>🌑 Overlay background with fade animation</p>
        <p>🔒 Scroll locking when open</p>
      </div>
    </div>
  )
}

export default App
