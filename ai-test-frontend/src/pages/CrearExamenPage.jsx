import React, { useEffect, useState } from 'react';
import axios from 'axios';

function CrearExamenPage() {
  const [nombre, setNombre] = useState('');
  const [preguntas, setPreguntas] = useState([]);
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [filtroMateria, setFiltroMateria] = useState('Todas');

  useEffect(() => {
    const cargarPreguntas = async () => {
      try {
        const res = await axios.get('http://localhost:3000/api/questions');
        setPreguntas(res.data.questions);
      } catch (error) {
        console.error('Error al cargar preguntas:', error);
      }
    };

    cargarPreguntas();
  }, []);

  const handleSeleccion = (id) => {
    setSeleccionadas((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3000/api/exams', {
        nombre,
        preguntas: seleccionadas
      });

      setMensaje('✅ Examen guardado correctamente');
      setNombre('');
      setSeleccionadas([]);
    } catch (error) {
      console.error('Error al guardar examen:', error);
      setMensaje('❌ Error al guardar examen');
    }
  };

  const materiasDisponibles = ['Todas', ...Array.from(new Set(preguntas.map((p) => p.topic)))];
  const preguntasFiltradas = filtroMateria === 'Todas'
    ? preguntas
    : preguntas.filter(p => p.topic === filtroMateria);

  return (
    <div style={styles.container}>
      <GlobalStyles />
      <h2 style={styles.header}>📝 Crear Examen</h2>
      <form onSubmit={handleGuardar} style={styles.form}>
        <label>Nombre del examen:</label>
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
          style={styles.input}
        />

        <label>Filtrar por materia:</label>
        <select
          value={filtroMateria}
          onChange={(e) => setFiltroMateria(e.target.value)}
          style={styles.input}
        >
          {materiasDisponibles.map((materia) => (
            <option key={materia} value={materia}>{materia}</option>
          ))}
        </select>

        <h4 style={{ marginTop: '1rem' }}>📌 Selecciona preguntas:</h4>
        {preguntasFiltradas.map((p) => (
          <div key={p._id} style={styles.card}>
            <label style={{ display: 'flex', alignItems: 'center' }}>
              <input
                type="checkbox"
                value={p._id}
                checked={seleccionadas.includes(p._id)}
                onChange={() => handleSeleccion(p._id)}
                style={{ marginRight: '0.5rem' }}
              />
              <strong>{p.enunciado}</strong>
            </label>
            <ul style={styles.opciones}>
              <li><strong>A)</strong> {p.opciones?.A}</li>
              <li><strong>B)</strong> {p.opciones?.B}</li>
              <li><strong>C)</strong> {p.opciones?.C}</li>
              <li><strong>D)</strong> {p.opciones?.D}</li>
            </ul>
            <div style={styles.meta}>Tema: {p.topic} | Nivel: {p.level}</div>
          </div>
        ))}

        <button type="submit" style={styles.button}>💾 Guardar Examen</button>
      </form>

      {mensaje && <p style={styles.mensaje}>{mensaje}</p>}
    </div>
  );
}

function GlobalStyles() {
  return (
    <style>
      {`
        button:hover {
          transform: scale(1.05);
          box-shadow: 0 8px 14px rgba(0,0,0,0.3);
        }
        button:active {
          transform: scale(0.98);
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
    color: 'white'
  },
  header: {
    backgroundColor: '#2628BF',
    padding: '1rem',
    borderRadius: '10px',
    textAlign: 'center',
    marginBottom: '2rem',
    boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
  },
  form: {
    maxWidth: '700px',
    margin: '0 auto'
  },
  input: {
    padding: '0.75rem',
    margin: '0.5rem 0 1rem',
    borderRadius: '8px',
    border: '1px solid #2628BF',
    width: '100%',
    fontSize: '1rem',
    outline: 'none',
    color: '#000'
  },
  card: {
    backgroundColor: '#3938D2',
    padding: '1rem',
    borderRadius: '10px',
    marginBottom: '1.5rem',
    boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
  },
  opciones: {
    marginTop: '0.5rem',
    paddingLeft: '1.5rem'
  },
  meta: {
    fontSize: '0.85rem',
    color: '#d0d0ff',
    marginTop: '0.5rem'
  },
  button: {
    backgroundColor: '#1319AC',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '10px',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.3s ease-in-out',
    display: 'block',
    margin: '1rem auto 0'
  },
  mensaje: {
    marginTop: '1.5rem',
    textAlign: 'center',
    fontWeight: 'bold'
  }
};

export default CrearExamenPage;
