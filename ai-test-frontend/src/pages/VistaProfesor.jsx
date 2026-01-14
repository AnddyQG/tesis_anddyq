import React from 'react';
import { useNavigate } from 'react-router-dom';

function VistaProfesor() {
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>🎓 Bienvenido, Profesor</h2>

      <div style={styles.buttonContainer}>
        <AnimatedButton onClick={() => navigate('/generador')}>🧠 Generar Preguntas</AnimatedButton>
        <AnimatedButton onClick={() => navigate('/preguntas')}>📚 Administrar Preguntas</AnimatedButton>
        <AnimatedButton onClick={() => navigate('/crear-examen')}>📝 Crear Examen</AnimatedButton>
        <AnimatedButton onClick={() => navigate('/examenes')}>📋 Ver Exámenes</AnimatedButton>
        <AnimatedButton onClick={() => navigate('/asignar-examen')}>📌 Asignar Examen a Estudiante</AnimatedButton>
      </div>
    </div>
  );
}

// Botón animado reutilizable
function AnimatedButton({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={styles.button}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#000999';
        e.currentTarget.style.transform = 'scale(1.05)';
        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '#1319AC';
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.2)';
      }}
    >
      {children}
    </button>
  );
}

// Estilos
const styles = {
  container: {
    backgroundColor: '#4C47E5',
    minHeight: '100vh',
    padding: '2rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    fontFamily: 'Arial, sans-serif'
  },
  header: {
    color: 'white',
    backgroundColor: '#2628BF',
    padding: '1rem 2rem',
    borderRadius: '12px',
    marginBottom: '2rem',
    boxShadow: '0 6px 16px rgba(0,0,0,0.3)',
    textAlign: 'center'
  },
  buttonContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: '1.2rem',
    maxWidth: '900px'
  },
  button: {
    backgroundColor: '#1319AC',
    color: 'white',
    border: 'none',
    padding: '0.85rem 1.6rem',
    borderRadius: '10px',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    boxShadow: '0 6px 12px rgba(0,0,0,0.2)',
    transition: 'all 0.3s ease-in-out',
    transform: 'scale(1)'
  }
};

export default VistaProfesor;
