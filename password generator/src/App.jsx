import { useState } from 'react'
import './App.css'

function App() {
  const [length, setLength] = useState(12)
  const [includeLowercase, setIncludeLowercase] = useState(true)
  const [includeNumbers, setIncludeNumbers] = useState(true)
  const [includeSymbols, setIncludeSymbols] = useState(false)
  const [includeUppercase, setIncludeUppercase] = useState(true)
  const [password, setPassword] = useState('')
  const [copied, setCopied] = useState(false)

  const LOWER = 'abcdefghijklmnopqrstuvwxyz'
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const NUMS = '0123456789'
  const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>?'

  function generatePassword() {
    let chars = ''
    let requiredChars = []
    
    if (includeUppercase) {
      chars += UPPER
      requiredChars.push(UPPER[Math.floor(Math.random() * UPPER.length)])
    }
    if (includeNumbers) {
      chars += NUMS
      requiredChars.push(NUMS[Math.floor(Math.random() * NUMS.length)])
    }
    if (includeSymbols) {
      chars += SYMBOLS
      requiredChars.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)])
    }

    if (!chars) {
      setPassword('')
      return
    }

    // Generate the base password
    const array = new Uint32Array(length)
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(array)
    } else {
      for (let i = 0; i < length; i++) array[i] = Math.floor(Math.random() * 4294967295)
    }

    let pass = ''
    // First, add required characters
    for (let i = 0; i < requiredChars.length; i++) {
      pass += requiredChars[i]
    }
    
    // Then fill the rest with random characters
    for (let i = requiredChars.length; i < length; i++) {
      const idx = array[i] % chars.length
      pass += chars.charAt(idx)
    }

    // Shuffle the password to mix required characters randomly
    pass = pass.split('').sort(() => Math.random() - 0.5).join('')
    
    setPassword(pass)
    setCopied(false)
  }

  async function copyToClipboard() {
    if (!password) return
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(password)
      } else {
        // fallback
        const ta = document.createElement('textarea')
        ta.value = password
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Copy failed', err)
    }
  }

  return (
    <div className="app-root">
      <h1>Password Generator</h1>

      <div className="generator">
        <div className="controls">
          <label>
            Length: <input type="number" min="4" max="64" value={length} onChange={(e) => setLength(Number(e.target.value))} />
          </label>

          <label>
            <input type="checkbox" checked={includeUppercase} onChange={(e) => setIncludeUppercase(e.target.checked)} /> Uppercase
          </label>

          <label>
            <input type="checkbox" checked={includeNumbers} onChange={(e) => setIncludeNumbers(e.target.checked)} /> Numbers
          </label>

          <label>
            <input type="checkbox" checked={includeSymbols} onChange={(e) => setIncludeSymbols(e.target.checked)} /> Symbols
          </label>

          <div className="buttons">
            <button onClick={generatePassword}>Generate</button>
            <button onClick={copyToClipboard} disabled={!password}>{copied ? 'Copied!' : 'Copy'}</button>
          </div>
        </div>

        <div className="output">
          <input readOnly value={password} placeholder="Your password will appear here" />
        </div>
      </div>

      <p className="notes">Tip: Use a long password and a password manager for best security.</p>
    </div>
  )
}

export default App
