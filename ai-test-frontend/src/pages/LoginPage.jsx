import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo-ia-educativa.png';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:3000/api/auth/login', {
        username,
        password,
      });

      const { token, user } = res.data;
      login({ token, user });
      localStorage.setItem('userId', user.id);
      console.log('🧪 Usuario logueado:', user);

      setMensaje(`Inicio de sesión exitoso. Rol: ${user.role}`);

      if (user.role === 'profesor') {
        navigate('/vista-profesor');
      } else if (user.role === 'estudiante') {
        navigate('/vista-estudiante');
      }
    } catch (error) {
      setMensaje(error.response?.data?.message || 'Error al iniciar sesión');
    }
  };

  return (
    <div style={{
      padding: '2rem',
      backgroundColor: '#FF9F96',
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'column'
    }}>
      {/*Logo más grande y con sombra */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <img
          src={logo}
          alt="IA Educativa"
          style={{
            width: '320px',
            height: 'auto',
            filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
          }}
        />
      </div>

      <div style={{
        backgroundColor: '#F08680',
        padding: '2rem',
        borderRadius: '12px',
        boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
        width: '100%',
        maxWidth: '400px'
      }}>
        <h2 style={{ color: '#C23B3D', textAlign: 'center' }}>Iniciar Sesión</h2>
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
            Iniciar sesión
          </button>
        </form>
        <p style={{ marginTop: '1rem', color: '#D15453', textAlign: 'center' }}>{mensaje}</p>
        <p style={{ textAlign: 'center' }}>
          ¿No tienes cuenta? <Link to="/register" style={{ color: '#C23B3D', fontWeight: 'bold' }}>Regístrate aquí</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
