import React, { useState } from 'react';
import axios from 'axios';

function GeneradorPage() {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('');
  const [count, setCount] = useState(3);
  const [mode, setMode] = useState('opcion'); // 'opcion' | 'respuesta_corta' | 'abierta' | 'mixto'
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(false);

  const BASE_URL = 'http://localhost:3000';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setQuestions(null);

    const endpoint = (() => {
      if (mode === 'mixto') return `${BASE_URL}/api/questions/generate/mixed`;
      if (mode === 'respuesta_corta') return `${BASE_URL}/api/questions/generate/short`;
      if (mode === 'abierta') return `${BASE_URL}/api/questions/generate/open`;
      return `${BASE_URL}/api/questions/generate`; // opcion
    })();

    try {
      
      const res = await axios.post(endpoint,
         { topic,
           level,
            count 
          });

      setQuestions(res.data.questions || res.data?.data || []);
    } catch (error) {
      console.error('Error generando preguntas:', error);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <GlobalStyles />
      <div style={styles.header}>
        <h1 style={styles.title}>🧠 Generador de Preguntas con IA</h1>
      </div>

      <form onSubmit={handleSubmit} style={styles.form}>
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          style={styles.input}
        >
          <option value="opcion">Generar (solo opción múltiple)</option>
          <option value="respuesta_corta">Generar (solo respuesta corta)</option>
          <option value="abierta">Generar (solo abierta)</option>
          <option value="mixto">Generar (mixto: opción + corta + abierta)</option>
        </select>

        <input
          placeholder="Tema (ej: redes de computadoras)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          required
          style={styles.input}
        />
        <input
          placeholder="Nivel (ej: universitario)"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          required
          style={styles.input}
        />
        <input
          type="number"
          min="1"
          max="10"
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          required
          style={styles.input}
        />

        <AnimatedButton
          type="submit"
          disabled={loading}
          loading={loading}
          mode={mode}
        />
      </form>

      {questions && (
        <div style={styles.resultBox}>
          <h2 style={styles.resultTitle}>📌 Preguntas generadas:</h2>
          {questions.length === 0 && (
            <div style={styles.questionCard}>No se generaron preguntas.</div>
          )}
          {questions.map((q, index) => (
            <div key={q._id || index} style={styles.questionCard}>
              <p><strong>{index + 1}. {q.enunciado}</strong></p>

              {q.tipo && (
                <p style={{ marginTop: 4, opacity: 0.9 }}>
                  <em>
                    Tipo:{' '}
                    {q.tipo === 'opcion'
                      ? 'Opción múltiple'
                      : q.tipo === 'respuesta_corta'
                      ? 'Respuesta corta'
                      : 'Abierta'}
                  </em>
                </p>
              )}

              {q.tipo === 'opcion' && q.opciones && (
                <ul style={{ marginTop: 8 }}>
                  <li>A) {q.opciones?.A ?? '-'}</li>
                  <li>B) {q.opciones?.B ?? '-'}</li>
                  <li>C) {q.opciones?.C ?? '-'}</li>
                  <li>D) {q.opciones?.D ?? '-'}</li>
                </ul>
              )}

              {q.tipo === 'respuesta_corta' && (
                <div style={{ marginTop: 8 }}>
                  <small style={{ opacity: 0.9 }}>
                    <strong>Respuesta esperada:</strong>{' '}
                    {q.respuestaCortaCorrecta ?? '(no provista)'}
                  </small>
                </div>
              )}

              {q.tipo === 'abierta' && (
                <div style={{ marginTop: 8 }}>
                  <small style={{ opacity: 0.9 }}>
                    Se califica manualmente por el docente.
                  </small>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AnimatedButton({ type = 'button', onClick, disabled, loading, mode = 'opcion' }) {
  const label =
    mode === 'mixto'
      ? '🎯 Generar (mixto)'
      : mode === 'respuesta_corta'
      ? '🎯 Generar (respuesta corta)'
      : mode === 'abierta'
      ? '🎯 Generar (abierta)'
      : '🎯 Generar (opción)';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...styles.button,
        backgroundColor: disabled ? '#3A38B0' : styles.button.backgroundColor,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'scale(1.05)';
          e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.3)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 6px 10px rgba(0, 0, 0, 0.2)';
      }}
    >
      {loading ? (
        <>
          <span style={spinnerStyle}></span> Generando...
        </>
      ) : (
        <>{label}</>
      )}
    </button>
  );
}

function GlobalStyles() {
  return (
    <style>
      {`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}
    </style>
  );
}

const styles = {
  container: {
    backgroundColor: '#4C47E5',
    minHeight: '100vh',
    padding: '2rem',
    fontFamily: 'Arial, sans-serif',
    color: 'white',
  },
  header: {
    backgroundColor: '#1F1DB3',
    padding: '1.2rem',
    borderRadius: '12px',
    marginBottom: '2rem',
    maxWidth: '1000px',
    margin: 'auto',
    textAlign: 'center',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
  },
  title: {
    margin: 0,
    fontSize: '1.7rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    maxWidth: '500px',
    margin: 'auto'
  },
  input: {
    padding: '0.8rem',
    borderRadius: '10px',
    border: '1px solid #3B39AE',
    fontSize: '1rem',
    color: '#333',
    backgroundColor: '#fff',
    outline: 'none'
  },
  button: {
    backgroundColor: '#1319AC',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '10px',
    fontSize: '1rem',
    fontWeight: 'bold',
    boxShadow: '0 6px 10px rgba(0,0,0,0.2)',
    transition: 'all 0.3s ease-in-out',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem'
  },
  resultBox: {
    marginTop: '3rem',
    padding: '1rem',
    maxWidth: '800px',
    marginLeft: 'auto',
    marginRight: 'auto'
  },
  resultTitle: {
    textAlign: 'center',
    marginBottom: '1rem',
    fontSize: '1.3rem'
  },
  questionCard: {
    backgroundColor: '#3938D2',
    padding: '1rem',
    borderRadius: '10px',
    marginBottom: '1rem',
    boxShadow: '0 3px 6px rgba(0,0,0,0.2)'
  }
};

const spinnerStyle = {
  width: '16px',
  height: '16px',
  border: '2px solid white',
  borderTop: '2px solid transparent',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite'
};

export default GeneradorPage;
