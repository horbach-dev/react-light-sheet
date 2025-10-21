import { useState } from 'react'
import BottomSheet from "./BottomSheet"

function App() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className='content'>
      <button onClick={() => setIsOpen(prev => !prev)}>Open modal</button>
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
    <div style={{ padding: 16 }}>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
      <p>content text</p>
    </div>
  )
}

export default App
