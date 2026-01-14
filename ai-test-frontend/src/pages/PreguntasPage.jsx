import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function PreguntasPage() {
  const [preguntas, setPreguntas] = useState([]);
  const [tema, setTema] = useState('');
  const [nivel, setNivel] = useState(''); // nuevo filtro
  const [tipo, setTipo] = useState('');   // '', 'opcion', 'respuesta_corta', 'abierta'
  const [confirmandoId, setConfirmandoId] = useState(null);
  const { user } = useAuth();

  const cargarPreguntas = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (tema) params.append('topic', tema);
      if (nivel) params.append('level', nivel);
      if (tipo) params.append('tipo', tipo);

      const url = params.toString()
        ? `http://localhost:3000/api/questions?${params.toString()}`
        : `http://localhost:3000/api/questions`;

      const res = await axios.get(url);
      setPreguntas(res.data.questions || []);
    } catch (error) {
      console.error('Error al cargar preguntas:', error);
      setPreguntas([]);
    }
  }, [tema, nivel, tipo]);

  useEffect(() => {
    cargarPreguntas();
  }, [cargarPreguntas]);

  const handleFiltrar = (e) => {
    e.preventDefault();
    cargarPreguntas();
  };

  const eliminarPregunta = async (id) => {
    try {
      await axios.delete(`http://localhost:3000/api/questions/${id}`);
      // vuelve a cargar y oculta confirmación
      await cargarPreguntas();
      setConfirmandoId(null);
    } catch (error) {
      console.error('Error al eliminar:', error);
      alert('No se pudo eliminar la pregunta');
    }
  };

  // Render seguro de opciones A-D (solo para tipo "opcion")
  const OpcionesAD = ({ opciones }) => {
    const ops = opciones && typeof opciones === 'object' ? opciones : {};
    const entries = Object.entries(ops);
    if (entries.length === 0) return null;
    return (
      <ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: '0.5rem' }}>
        {entries.map(([letra, texto]) => (
          <li key={letra}><strong>{letra})</strong> {texto || '—'}</li>
        ))}
      </ul>
    );
  };

  // Render de “respuesta de referencia” (solo visible para profesor)
  const RespuestaReferencia = ({ pregunta }) => {
    if (user?.role !== 'profesor') return null;

    if (pregunta.tipo === 'opcion') {
      return (
        <p><strong>✔ Respuesta correcta:</strong> {pregunta.respuestaCorrecta || '—'}</p>
      );
    }
    if (pregunta.tipo === 'respuesta_corta') {
      return (
        <p><strong>✔ Respuesta esperada:</strong> {pregunta.respuestaCortaCorrecta || '—'}</p>
      );
    }
    // abierta no tiene respuesta de referencia
    return null;
  };

  const etiquetaTipo = (t) => {
    if (t === 'opcion') return 'Opción múltiple';
    if (t === 'respuesta_corta') return 'Respuesta corta';
    if (t === 'abierta') return 'Abierta';
    return '—';
  };

  return (
    <div style={{
      backgroundColor: '#4C47E5',
      minHeight: '100vh',
      padding: '2rem',
      color: 'white',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h2 style={{
        backgroundColor: '#2628BF',
        padding: '1rem',
        borderRadius: '10px',
        textAlign: 'center',
        marginBottom: '2rem',
        boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
      }}>📚 Listado de Preguntas</h2>

      <form onSubmit={handleFiltrar} style={{
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '1rem',
        flexWrap: 'wrap'
      }}>
        <input
          type="text"
          value={tema}
          onChange={(e) => setTema(e.target.value)}
          placeholder="Tema (ej: matemáticas)"
          style={inputStyle}
        />
        <input
          type="text"
          value={nivel}
          onChange={(e) => setNivel(e.target.value)}
          placeholder="Nivel (ej: universitario)"
          style={inputStyle}
        />
        <select
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          style={inputStyle}
        >
          <option value="">Todos los tipos</option>
          <option value="opcion">Opción múltiple</option>
          <option value="respuesta_corta">Respuesta corta</option>
          <option value="abierta">Abierta</option>
        </select>

        <AnimatedButton type="submit">🔍 Buscar</AnimatedButton>
      </form>

      {preguntas.map((pregunta, index) => (
        <div key={pregunta._id} style={cardStyle}>
          <strong style={{ fontSize: '1.1rem' }}>
            • {pregunta.topic || '—'} {pregunta.level ? `- ${pregunta.level}` : ''} {pregunta.tipo ? `· ${etiquetaTipo(pregunta.tipo)}` : ''}
          </strong>

          <div style={{ marginTop: '0.5rem' }}>
            <p>{index + 1}. {pregunta.enunciado}</p>

            {/* Solo mostrar opciones si es tipo "opcion" */}
            {pregunta.tipo === 'opcion' && (
              <OpcionesAD opciones={pregunta.opciones} />
            )}

            {/* Si es abierta, un indicativo */}
            {pregunta.tipo === 'abierta' && (
              <p style={{ marginTop: '0.5rem', opacity: 0.9 }}>
                (Se califica manualmente por el docente)
              </p>
            )}

            {/* Referencia/solución (solo profesores) */}
            <RespuestaReferencia pregunta={pregunta} />
          </div>

          {confirmandoId === pregunta._id ? (
            <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
              <button
                onClick={() => eliminarPregunta(pregunta._id)}
                style={confirmButtonStyle}
              >✅ Confirmar</button>
              <button
                onClick={() => setConfirmandoId(null)}
                style={cancelButtonStyle}
              >❌ Cancelar</button>
            </div>
          ) : (
            <DeleteButton onClick={() => setConfirmandoId(pregunta._id)} />
          )}
        </div>
      ))}

      {preguntas.length === 0 && (
        <div style={{
          textAlign: 'center',
          opacity: 0.9
        }}>
          No hay preguntas para los filtros aplicados.
        </div>
      )}
    </div>
  );
}

// Estilo tarjeta
const cardStyle = {
  backgroundColor: '#3938D2',
  padding: '1.5rem',
  borderRadius: '10px',
  marginBottom: '1.5rem',
  boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
};

// Estilo input
const inputStyle = {
  padding: '0.75rem',
  borderRadius: '8px',
  border: '1px solid #2628BF',
  fontSize: '1rem',
  outline: 'none',
  color: '#000',
  backgroundColor: '#fff',
  minWidth: 180
};

// Botón animado
function AnimatedButton({ children, ...props }) {
  return (
    <button
      {...props}
      style={{
        backgroundColor: '#1319AC',
        color: 'white',
        border: 'none',
        padding: '0.75rem 1.5rem',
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

// Botón eliminar
function DeleteButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        marginTop: '1rem',
        backgroundColor: 'transparent',
        color: 'white',
        border: '2px solid #ff4d4d',
        padding: '0.5rem 1rem',
        borderRadius: '8px',
        fontWeight: 'bold',
        cursor: 'pointer',
        transition: 'all 0.3s ease-in-out'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#ff4d4d';
        e.currentTarget.style.color = 'white';
        e.currentTarget.style.transform = 'scale(1.05)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
        e.currentTarget.style.color = 'white';
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      🗑 Eliminar
    </button>
  );
}

// Botones confirmar/cancelar
const confirmButtonStyle = {
  backgroundColor: '#28a745',
  color: 'white',
  border: 'none',
  padding: '0.5rem 1rem',
  borderRadius: '8px',
  fontWeight: 'bold',
  cursor: 'pointer'
};

const cancelButtonStyle = {
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  padding: '0.5rem 1rem',
  borderRadius: '8px',
  fontWeight: 'bold',
  cursor: 'pointer'
};

export default PreguntasPage;
