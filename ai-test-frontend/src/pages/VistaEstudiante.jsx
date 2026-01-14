import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const VistaEstudiante = () => {
  const navigate = useNavigate();
  const [asignaciones, setAsignaciones] = useState([]);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    const fetchAsignaciones = async () => {
      const userId = localStorage.getItem('userId');

      if (!userId) {
        setMensaje('⚠️ No se encontró tu sesión. Por favor vuelve a iniciar sesión.');
        return;
      }

      try {
        const res = await axios.get(`http://localhost:3000/api/asignaciones/estudiante/${userId}`);
        setAsignaciones(res.data.examenes);
      } catch (error) {
        console.error('Error al cargar exámenes asignados:', error);
        setMensaje('❌ No se pudieron cargar tus exámenes.');
      }
    };

    fetchAsignaciones();
  }, []);

  return (
    <div style={{
      backgroundColor: '#336F51',
      minHeight: '100vh',
      padding: '2rem 1rem',
      fontFamily: 'Arial, sans-serif',
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    }}>
      <div style={{
        backgroundColor: '#265F42',
        padding: '1.5rem 2rem',
        borderRadius: '14px',
        boxShadow: '0 6px 16px rgba(0,0,0,0.25)',
        width: '100%',
        maxWidth: '800px',
        textAlign: 'center',
        marginBottom: '2rem'
      }}>
        <h2 style={{ margin: 0 }}>👋 Bienvenido, Estudiante</h2>
        <p style={{ marginTop: '0.5rem', opacity: 0.9 }}>Accede a tus evaluaciones asignadas</p>
        <div style={{ marginTop: '1.5rem' }}>
          <AnimatedButton onClick={() => navigate('/historial')}>📈 Ver Historial de Resultados</AnimatedButton>
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: '800px' }}>
        <h3 style={{ marginBottom: '1rem' }}>📚 Exámenes Asignados</h3>
        {mensaje && (
          <p style={{ color: '#F5F5DC', fontWeight: 'bold', marginBottom: '1.5rem' }}>{mensaje}</p>
        )}

        {asignaciones.length === 0 ? (
          <p style={{ textAlign: 'center' }}>No tienes exámenes asignados por el momento.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {asignaciones.map((exam) => (
              <div
                key={exam._id}
                style={{
                  backgroundColor: '#1A4F34',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'transform 0.3s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.01)' }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)' }}
              >
                <div>
                  <strong>📝 {exam.name || exam.nombre}</strong>
                </div>
                <AnimatedButton onClick={() => navigate(`/resolver-examen/${exam._id}`)}>
                  Resolver
                </AnimatedButton>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

//  Botón animado reutilizable
function AnimatedButton({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        backgroundColor: '#0D3F25',
        color: 'white',
        border: 'none',
        padding: '0.6rem 1.2rem',
        borderRadius: '10px',
        fontSize: '1rem',
        fontWeight: 'bold',
        cursor: 'pointer',
        boxShadow: '0 6px 10px rgba(0,0,0,0.2)',
        transition: 'all 0.3s ease-in-out'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#002F16';
        e.currentTarget.style.transform = 'scale(1.05)';
        e.currentTarget.style.boxShadow = '0 8px 14px rgba(0, 0, 0, 0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '#0D3F25';
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 6px 10px rgba(0,0,0,0.2)';
      }}
    >
      {children}
    </button>
  );
}

export default VistaEstudiante;
