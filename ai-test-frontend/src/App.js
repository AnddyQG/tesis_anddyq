import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegistroPage from './pages/RegistroPage';
import GeneradorPage from './pages/GeneradorPage';

import VistaProfesor from './pages/VistaProfesor';
import VistaEstudiante from './pages/VistaEstudiante';
import { PrivateRoute } from './components/PrivateRoute';
import PreguntasPage from './pages/PreguntasPage';
import CrearExamenPage from './pages/CrearExamenPage';
import VerExamenesPage from './pages/VerExamenesPage';
import ResolverExamenPage from './pages/ResolverExamenPage';
import AsignarExamenPage from './pages/AsignarExamenPage';
import HistorialResultadosPage from './pages/HistorialResultadosPage';

// NUEVAS PÁGINAS
import EntregasExamenPage from './pages/EntregasExamenPage';
import RevisarResultadoPage from './pages/RevisarResultadoPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegistroPage />} />

      {/* Redirección por rol */}
      <Route
        path="/vista-profesor"
        element={<PrivateRoute allowedRole="profesor"><VistaProfesor /></PrivateRoute>}
      />
      <Route
        path="/vista-estudiante"
        element={<PrivateRoute allowedRole="estudiante"><VistaEstudiante /></PrivateRoute>}
      />

      {/* Funcionalidades internas */}
      <Route
        path="/generador"
        element={<PrivateRoute allowedRole="profesor"><GeneradorPage /></PrivateRoute>}
      />

      <Route
        path="/preguntas"
        element={
          <PrivateRoute allowedRole="profesor">
            <PreguntasPage />
          </PrivateRoute>
        }
      />

      <Route
        path="/crear-examen"
        element={<PrivateRoute allowedRole="profesor"><CrearExamenPage /></PrivateRoute>}
      />

      <Route
        path="/examenes"
        element={<PrivateRoute allowedRole="profesor"><VerExamenesPage /></PrivateRoute>}
      />

      {/* NUEVAS RUTAS PROFESOR: ver entregas y revisar/corregir */}
      <Route
        path="/examenes/:examenId/entregas"
        element={<PrivateRoute allowedRole="profesor"><EntregasExamenPage /></PrivateRoute>}
      />
      <Route
        path="/examenes/:examenId/entregas/:resultadoId"
        element={<PrivateRoute allowedRole="profesor"><RevisarResultadoPage /></PrivateRoute>}
      />

      <Route
        path="/resolver-examen/:examenId"
        element={<PrivateRoute allowedRole="estudiante"><ResolverExamenPage /></PrivateRoute>}
      />

      <Route path="/asignar-examen" element={<AsignarExamenPage />} />
      <Route path="/historial" element={<HistorialResultadosPage />} />
    </Routes>
  );
}

export default App;
