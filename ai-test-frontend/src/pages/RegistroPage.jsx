import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function RegistroPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('estudiante');
  const [mensaje, setMensaje] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:3000/api/auth/register', {
        username,
        password,
        role,
      });

      if (res.data.success) {
        setMensaje('✅ Usuario registrado correctamente. Redirigiendo al login...');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        setMensaje(res.data.message || 'Error en el registro');
      }
    } catch (error) {
      setMensaje(error.response?.data?.message || 'Error en el registro');
    }
  };

  return (
    <div style={{
      padding: '2rem',
      backgroundColor: '#FF9F96',
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div style={{
        backgroundColor: '#F08680',
        padding: '2rem',
        borderRadius: '12px',
        boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
        width: '100%',
        maxWidth: '400px'
      }}>
        <h2 style={{ color: '#C23B3D', textAlign: 'center' }}>Registro de Usuario</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
          <input
            placeholder="Nombre de usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{
              margin: '0.5rem 0',
              padding: '0.75rem',
              border: '1px solid #E16D6A',
              borderRadius: '6px'
            }}
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              margin: '0.5rem 0',
              padding: '0.75rem',
              border: '1px solid #E16D6A',
              borderRadius: '6px'
            }}
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{
              margin: '0.5rem 0',
              padding: '0.75rem',
              border: '1px solid #E16D6A',
              borderRadius: '6px'
            }}
          >
            <option value="estudiante">Estudiante</option>
            <option value="profesor">Profesor</option>
          </select>
          <button type="submit" style={{
            backgroundColor: '#C23B3D',
            color: 'white',
            padding: '0.75rem',
            border: 'none',
            borderRadius: '6px',
            marginTop: '1rem',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}>
            Registrarse
          </button>
        </form>
        <p style={{ marginTop: '1rem', color: '#D15453', textAlign: 'center' }}>{mensaje}</p>
      </div>
    </div>
  );
}

export default RegistroPage;
