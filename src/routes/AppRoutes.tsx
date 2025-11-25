import React from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Home from '../features/home/Home'
import DashboardProductivo from '../features/productivo/pages/DashboardProductivo'
import AnimalList from '../features/productivo/pages/AnimalList'
import Proyectos from '../features/financiero/pages/Proyectos'
import ProyectoDetalle from '../features/financiero/pages/ProyectoDetalle'
import ClimaDashboard from '../features/clima/pages/ClimaDashboard'
import RoleSelector from '../components/RoleSelector'
import { ErrorBoundary } from '../components/ErrorBoundary'

export default function AppRoutes() {
  console.log('[AppRoutes] render')
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow p-4">
        <div className="container mx-auto flex items-center gap-4 justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-bold">AgroGanado 360</h1>
            <nav className="flex gap-3">
              <Link to="/" className="text-sm text-blue-600">Home</Link>
              <Link to="/productivo" className="text-sm text-blue-600">Productivo</Link>
              <Link to="/productivo/animales" className="text-sm text-blue-600">Animales</Link>
              <Link to="/financiero" className="text-sm text-blue-600">Financiero</Link>
              <Link to="/clima" className="text-sm text-blue-600">Clima</Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Role selector persisted in userStore */}
            <RoleSelector />
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/productivo" element={<DashboardProductivo />} />
          <Route path="/productivo/animales" element={<AnimalList />} />
          <Route path="/financiero" element={<Proyectos />} />
          <Route path="/financiero/proyecto/:id" element={<ProyectoDetalle />} />
          <Route path="/clima" element={
            <ErrorBoundary>
              <ClimaDashboard />
            </ErrorBoundary>
          } />
          {/* Catch-all: redirect unknown paths to home (prevents incorrect raw path navigation) */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
