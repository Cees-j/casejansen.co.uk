import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@job/components/AppShell'
import { Toaster } from '@job/components/ui/sonner'
import { JOB_BASE } from '@job/paths'
import Dashboard from '@job/pages/index'
import JobDetail from '@job/pages/jobs.$jobId'
import Materials from '@job/pages/materials'
import Reports from '@job/pages/reports'
import TimeLog from '@job/pages/time'

export function JobDemoApp() {
  return (
    <>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="jobs/:jobId" element={<JobDetail />} />
          <Route path="time" element={<TimeLog />} />
          <Route path="materials" element={<Materials />} />
          <Route path="reports" element={<Reports />} />
          <Route path="*" element={<Navigate to={JOB_BASE} replace />} />
        </Route>
      </Routes>
      <Toaster />
    </>
  )
}
