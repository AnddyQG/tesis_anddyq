import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const BASE_URL = 'http://localhost:3000';

function VerExamenesPage() {
  const [examenes, setExamenes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const cargarExamenes = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/exams`);
        const examenesConPreguntas = res.data.exams.map((ex) => ({
          ...ex,
          questions: Array.isArray(ex.questions) ? ex.questions : []
        }));
        setExamenes(examenesConPreguntas);
      } catch (error) {
        console.error('Error al cargar exámenes:', error);
      }
    };

    cargarExamenes();
  }, []);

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
      }}>
        📋 Exámenes Creados
      </h2>

      {examenes.length === 0 ? (
        <p style={{ textAlign: 'center' }}>No hay exámenes disponibles.</p>
      ) : (
        examenes.map((examen) => (
          <div
            key={examen._id}
            style={cardStyle}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.02)';
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0, 0, 0, 0.2)';
            }}
          >
            <h3 style={{ marginBottom: '0.5rem', color: '#ffffff' }}>{examen.name}</h3>

            <ul style={{ paddingLeft: '1.5rem' }}>
              {examen.questions.length > 0 ? (
                examen.questions.map((p) => (
                  <li key={p._id} style={{ marginBottom: '0.5rem' }}>
                    <strong>{p.enunciado || `${p.topic} - ${p.level}`}</strong>
                  </li>
                ))
              ) : (
                <li style={{ fontStyle: 'italic', color: '#dddddd' }}>
                  Este examen no tiene preguntas asignadas.
                </li>
              )}
            </ul>

            <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
              <button
                onClick={() => navigate(`/examenes/${examen._id}/entregas`)}
                style={secondaryButton}
              >
                📥 Revisar entregas
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

const cardStyle = {
  backgroundColor: '#3938D2',
  padding: '1.5rem',
  borderRadius: '12px',
  marginBottom: '1.5rem',
  boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
  transition: 'all 0.3s ease-in-out'
};

const secondaryButton = {
  backgroundColor: 'transparent',
  color: 'white',
  border: '2px solid #00e5ff',
  padding: '0.5rem 1rem',
  borderRadius: '8px',
  fontWeight: 'bold',
  cursor: 'pointer',
  transition: 'all 0.2s ease-in-out'
};

export default VerExamenesPage;
