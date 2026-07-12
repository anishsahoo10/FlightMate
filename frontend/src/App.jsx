import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import UploadTicketPage from './pages/UploadTicketPage'
import ConfirmTicketPage from './pages/ConfirmTicketPage'
import TicketDetailPage from './pages/TicketDetailPage'
import PlanJourneyPage from './pages/PlanJourneyPage'
import TripResultPage from './pages/TripResultPage'
import BookRidePage from './pages/BookRidePage'
import RideConfirmationPage from './pages/RideConfirmationPage'
import TripHistoryPage from './pages/TripHistoryPage'

function PrivateRoute({ children }) {
  const token = useAuthStore((s) => s.token)
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />

        {/* Phase 1 */}
        <Route path="dashboard"              element={<DashboardPage />} />

        {/* Phase 2 */}
        <Route path="upload"                 element={<UploadTicketPage />} />
        <Route path="tickets/:id/confirm"    element={<ConfirmTicketPage />} />
        <Route path="tickets/:id"            element={<TicketDetailPage />} />

        {/* Phase 3 */}
        <Route path="tickets/:ticketId/plan" element={<PlanJourneyPage />} />
        <Route path="trips/:id"              element={<TripResultPage />} />

        {/* Phase 4 */}
        <Route path="trips/:id/book-ride"    element={<BookRidePage />} />
        <Route path="rides/:id"              element={<RideConfirmationPage />} />

        {/* Phase 5 */}
        <Route path="history"                element={<TripHistoryPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
