// src/pages/ExamenesAsignadosPage.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function ExamenesAsignadosPage() {
  const [asignaciones, setAsignaciones] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const cargarAsignaciones = async () => {
      try {
        const userId = localStorage.getItem('userId');
        const res = await axios.get(`http://localhost:3000/api/asignaciones/estudiante/${userId}`);
        setAsignaciones(res.data.asignaciones);
      } catch (error) {
        console.error('Error al cargar asignaciones:', error.message);
        setMensaje('❌ Error al cargar exámenes asignados');
      }
    };

    cargarAsignaciones();
  }, []);

  const iniciarExamen = (asignacionId) => {
    navigate(`/resolver-examen/${asignacionId}`);
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2>📝 Exámenes Asignados</h2>
      {mensaje && <p>{mensaje}</p>}
      {asignaciones.length === 0 ? (
        <p>No tienes exámenes asignados.</p>
      ) : (
        asignaciones.map((a) => (
          <div key={a._id} style={{ border: '1px solid #ccc', padding: '1rem', borderRadius: '6px', marginBottom: '1rem' }}>
            <h4>{a.examen?.name || a.examen?.nombre}</h4>
            <button onClick={() => iniciarExamen(a._id)}>📘 Resolver</button>
          </div>
        ))
      )}
    </div>
  );
}

export default ExamenesAsignadosPage;
