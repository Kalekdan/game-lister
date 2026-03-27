import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SourceProvider } from './context/SourceContext'
import Navbar from './components/Navbar'
import Library from './pages/Library'
import Settings from './pages/Settings'
import './App.css'

function App() {
  return (
    <SourceProvider>
      <BrowserRouter>
        <Navbar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Library />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </BrowserRouter>
    </SourceProvider>
  )
}

export default App
