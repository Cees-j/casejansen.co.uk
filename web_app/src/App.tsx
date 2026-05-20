import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ExamplesPage } from './pages/ExamplesPage'
import { HomePage } from './pages/HomePage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/examples" element={<ExamplesPage />} />
      </Routes>
    </BrowserRouter>
  )
}
