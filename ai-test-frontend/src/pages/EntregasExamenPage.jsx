import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

function EntregasExamenPage() {
  const { examenId } = useParams();
  const navigate = useNavigate();
  const [entregas, setEntregas] = useState([]);
  const [onlyPending, setOnlyPending] = useState(false);
  const [loading, setLoading] = useState(false);

  const cargar = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/api/resultados`, {
        params: { examenId, onlyPending }
      });
      setEntregas(res.data?.resultados || []);
    } catch (e) {
      console.error('Error listando entregas:', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); /* eslint-disable-next-line */ }, [examenId, onlyPending]);

  return (
    <div style={container}>
      <h2 style={header}>📥 Entregas del Examen</h2>

      <div style={{ maxWidth: 900, margin: '0 auto 1rem', display: 'flex', gap: 12, alignItems: 'center' }}>
        <button onClick={() => navigate(-1)} style={ghostBtn}>⬅ Volver</button>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="checkbox"
            checked={onlyPending}
            onChange={(e) => setOnlyPending(e.target.checked)}
          />
          Mostrar solo pendientes de revisión
        </label>
        <button onClick={cargar} style={ghostBtn}>🔄 Actualizar</button>
      </div>

      {loading && <p style={{ textAlign: 'center' }}>Cargando...</p>}

      {!loading && entregas.length === 0 && (
        <p style={{ textAlign: 'center' }}>No hay entregas para este examen.</p>
      )}

      {entregas.map((r) => (
        <div key={r._id} style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div><strong>Estudiante:</strong> {r.estudiante?.name || '—'} <span style={{ opacity: 0.8 }}>{r.estudiante?.email || ''}</span></div>
              <div><strong>Fecha:</strong> {new Date(r.fecha).toLocaleString()}</div>
            </div>
            <div>
              <div><strong>Calificación actual:</strong> {r.calificacion} / {r.evaluablesCount}</div>
              <div><strong>Total de ítems:</strong> {r.totalItems}</div>
              <div><strong>Pendientes manual:</strong> {r.pendientesManual}</div>
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <Link to={`/examenes/${examenId}/entregas/${r._id}`} style={primaryLink}>
              ✏️ Revisar
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

/* estilos */
const container = {
  backgroundColor: '#4C47E5',
  minHeight: '100vh',
  padding: '2rem',
  color: 'white',
  fontFamily: 'Arial, sans-serif'
};

const header = {
  backgroundColor: '#2628BF',
  padding: '1rem',
  borderRadius: '10px',
  textAlign: 'center',
  marginBottom: '2rem',
  boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
};

const card = {
  backgroundColor: '#3938D2',
  padding: '1.2rem',
  borderRadius: '10px',
  marginBottom: '1rem',
  boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
};

const ghostBtn = {
  background: 'transparent',
  color: 'white',
  border: '2px solid #00e5ff',
  padding: '0.4rem 0.9rem',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 'bold'
};

const primaryLink = {
  display: 'inline-block',
  backgroundColor: '#1319AC',
  color: 'white',
  textDecoration: 'none',
  padding: '0.55rem 1rem',
  borderRadius: 10,
  fontWeight: 'bold',
  boxShadow: '0 6px 10px rgba(0,0,0,0.2)'
};

export default EntregasExamenPage;
