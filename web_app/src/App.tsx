import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ExamplesPage } from './pages/ExamplesPage'
import { HomePage } from './pages/HomePage'
import { BarberDashboardDemoPage } from './pages/BarberDashboardDemoPage'
import { InstantQuoteDemoPage } from './pages/InstantQuoteDemoPage'
import { JobTrackerDemoPage } from './pages/JobTrackerDemoPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/examples" element={<ExamplesPage />} />
        <Route path="/examples/instant-quote" element={<InstantQuoteDemoPage />} />
        <Route path="/examples/barber-dashboard/*" element={<BarberDashboardDemoPage />} />
        <Route path="/examples/job-tracker/*" element={<JobTrackerDemoPage />} />
      </Routes>
    </BrowserRouter>
  )
}
