import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from '@barber/components/Layout'
import { AppProvider } from '@barber/context/AppContext'
import { BARBER_BASE } from '@barber/paths'
import BarbersPage from '@barber/pages/barbers'
import CheckIn from '@barber/pages/checkin'
import Dashboard from '@barber/pages/index'
import MemberProfile from '@barber/pages/members.$id'
import MembersPage from '@barber/pages/members'
import NewMember from '@barber/pages/members.new'
import PaymentsPage from '@barber/pages/payments'
import ReportsPage from '@barber/pages/reports'
import SettingsPage from '@barber/pages/settings'
import TiersPage from '@barber/pages/tiers'
import VisitsPage from '@barber/pages/visits'

export function BarberDemoApp() {
  const queryClient = useMemo(() => new QueryClient(), [])

  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="members" element={<MembersPage />} />
            <Route path="members/new" element={<NewMember />} />
            <Route path="members/:id" element={<MemberProfile />} />
            <Route path="checkin" element={<CheckIn />} />
            <Route path="visits" element={<VisitsPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="barbers" element={<BarbersPage />} />
            <Route path="tiers" element={<TiersPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to={BARBER_BASE} replace />} />
          </Route>
        </Routes>
      </AppProvider>
    </QueryClientProvider>
  )
}
