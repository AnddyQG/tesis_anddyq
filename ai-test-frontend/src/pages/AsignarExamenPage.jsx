import React, { useEffect, useState } from 'react';
import axios from 'axios';

function AsignarExamenPage() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [examenes, setExamenes] = useState([]);
  const [estudianteSeleccionado, setEstudianteSeleccionado] = useState('');
  const [examenSeleccionado, setExamenSeleccionado] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const usuariosRes = await axios.get('http://localhost:3000/api/users');
        const examenesRes = await axios.get('http://localhost:3000/api/exams');

        const estudiantesFiltrados = usuariosRes.data.users.filter(user => user.role === 'estudiante');
        setEstudiantes(estudiantesFiltrados);
        setExamenes(examenesRes.data.exams);
      } catch (error) {
        console.error('Error al cargar datos:', error.message);
      }
    };

    cargarDatos();
  }, []);

  const handleAsignar = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3000/api/asignaciones', {
        estudianteId: estudianteSeleccionado,
        examenId: examenSeleccionado,
      });
      setMensaje('✅ Examen asignado correctamente');
      setEstudianteSeleccionado('');
      setExamenSeleccionado('');
    } catch (error) {
      console.error('Error al asignar examen:', error.message);
      setMensaje('❌ Error al asignar examen');
    }
  };

  useEffect(() => {
    if (mensaje) {
      const timer = setTimeout(() => setMensaje(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [mensaje]);

  return (
    <div style={{
      backgroundColor: '#4C47E5',
      minHeight: '100vh',
      padding: '2rem',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontFamily: 'Arial, sans-serif',
      color: 'white'
    }}>
      <div style={{
        backgroundColor: '#3938D2',
        padding: '2rem',
        borderRadius: '12px',
        boxShadow: '0 6px 12px rgba(0,0,0,0.3)',
        width: '100%',
        maxWidth: '500px'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>📌 Asignar Examen</h2>
        <form onSubmit={handleAsignar} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label>Selecciona estudiante:</label>
            <select
              value={estudianteSeleccionado}
              onChange={(e) => setEstudianteSeleccionado(e.target.value)}
              required
              style={selectStyle}
            >
              <option value="">--Seleccionar--</option>
              {estudiantes.map((est) => (
                <option key={est._id} value={est._id}>
                  {est.username}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Selecciona examen:</label>
            <select
              value={examenSeleccionado}
              onChange={(e) => setExamenSeleccionado(e.target.value)}
              required
              style={selectStyle}
            >
              <option value="">--Seleccionar--</option>
              {examenes.map((ex) => (
                <option key={ex._id} value={ex._id}>
                  {ex.name || ex.nombre}
                </option>
              ))}
            </select>
          </div>

          <AnimatedButton type="submit">✅ Asignar Examen</AnimatedButton>
        </form>

        {mensaje && (
          <p
            style={{
              marginTop: '1.5rem',
              color: mensaje.includes('✅') ? '#00FF9A' : '#FF6464',
              fontWeight: 'bold',
              textAlign: 'center'
            }}
          >
            {mensaje}
          </p>
        )}
      </div>
    </div>
  );
}

// 🔹 Selects estilizados
const selectStyle = {
  marginTop: '0.5rem',
  padding: '0.75rem',
  width: '100%',
  borderRadius: '8px',
  border: '1px solid #2628BF',
  fontSize: '1rem',
  color: '#000'
};

//  Botón con animación
function AnimatedButton({ children, type = 'button' }) {
  return (
    <button
      type={type}
      style={{
        backgroundColor: '#1319AC',
        color: 'white',
        border: 'none',
        padding: '0.75rem',
        borderRadius: '10px',
        fontSize: '1rem',
        fontWeight: 'bold',
        cursor: 'pointer',
        boxShadow: '0 6px 10px rgba(0,0,0,0.2)',
        transition: 'all 0.3s ease-in-out'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#000999';
        e.currentTarget.style.transform = 'scale(1.05)';
        e.currentTarget.style.boxShadow = '0 8px 14px rgba(0, 0, 0, 0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '#1319AC';
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 6px 10px rgba(0,0,0,0.2)';
      }}
    >
      {children}
    </button>
  );
}

export default AsignarExamenPage;
