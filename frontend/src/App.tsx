import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import ProtectedRoute from './components/ProtectedRoute'
import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import FarmerHubPage from './pages/FarmerHubPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import FarmsPage from './pages/FarmsPage'
import FieldsPage from './pages/FieldsPage'
import CropManagementPage from './pages/CropManagementPage'
import CropMappingPage from './pages/CropMappingPage'
import CropRecommendationPage from './pages/CropRecommendationPage'
import AssistantPage from './pages/AssistantPage'
import FieldMonitoringPage from './pages/FieldMonitoringPage'
import DiseaseDetectionPage from './pages/DiseaseDetectionPage'
import IrrigationPage from './pages/IrrigationPage'
import WeatherPage from './pages/WeatherPage'
import CropPredictionsPage from './pages/CropPredictionsPage'
import MarketPricesPage from './pages/MarketPricesPage'
import AlertsPage from './pages/AlertsPage'
import ReportsPage from './pages/ReportsPage'
import MessagesPage from './pages/MessagesPage'
import CommunityPage from './pages/CommunityPage'
import SettingsPage from './pages/SettingsPage'

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return null
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
          <ToastProvider>
          <Routes>
            {/* Public marketing site */}
            <Route element={<PublicLayout />}>
              <Route index element={<LandingPage />} />
            </Route>

            {/* Auth */}
            <Route
              path="/login"
              element={
                <PublicOnly>
                  <LoginPage />
                </PublicOnly>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnly>
                  <RegisterPage />
                </PublicOnly>
              }
            />

            {/* Protected app */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="farmer-hub" element={<FarmerHubPage />} />
                <Route path="farms" element={<FarmsPage />} />
                <Route path="fields" element={<FieldsPage />} />
                <Route path="crop-management" element={<CropManagementPage />} />
                <Route path="crop-mapping" element={<CropMappingPage />} />
                <Route path="crop-recommendations" element={<CropRecommendationPage />} />
                <Route path="assistant" element={<AssistantPage />} />
                <Route path="field-monitoring" element={<FieldMonitoringPage />} />
                <Route path="ai-disease-detection" element={<DiseaseDetectionPage />} />
                <Route path="irrigation" element={<IrrigationPage />} />
                <Route path="weather" element={<WeatherPage />} />
                <Route path="crop-predictions" element={<CropPredictionsPage />} />
                <Route path="market-prices" element={<MarketPricesPage />} />
                <Route path="alerts" element={<AlertsPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="messages" element={<MessagesPage />} />
                <Route path="community" element={<CommunityPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
      </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
