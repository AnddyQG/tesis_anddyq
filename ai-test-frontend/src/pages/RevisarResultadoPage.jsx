import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

function RevisarResultadoPage() {
  const { examenId, resultadoId } = useParams();
  const navigate = useNavigate();
  const [detalle, setDetalle] = useState(null);
  const [edits, setEdits] = useState({}); // { preguntaId: { esCorrecta?: boolean, feedback?: string } }
  const [overrideAuto, setOverrideAuto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const cargar = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/resultados/${resultadoId}`);
      setDetalle(res.data?.resultado || null);
      setMsg('');
    } catch (e) {
      console.error('Error obteniendo detalle:', e.message);
      setMsg('❌ No se pudo cargar el resultado');
    }
  };

  useEffect(() => { cargar(); /* eslint-disable-next-line */ }, [resultadoId]);

  const pendientes = useMemo(() => {
    const arr = detalle?.respuestas || [];
    return arr.filter(r => r.needsManualReview === true || r.tipo === 'abierta' && typeof r.esCorrecta !== 'boolean').length;
  }, [detalle]);

  const setEdit = (pid, key, value) => {
    setEdits(prev => ({ ...prev, [pid]: { ...prev[pid], [key]: value } }));
  };

  const guardar = async () => {
    const items = Object.entries(edits)
      .map(([preguntaId, v]) => ({
        preguntaId,
        esCorrecta: typeof v.esCorrecta === 'boolean' ? v.esCorrecta : undefined,
        feedback: typeof v.feedback === 'string' ? v.feedback : undefined
      }))
      .filter(it => typeof it.esCorrecta === 'boolean' || typeof it.feedback === 'string');

    if (items.length === 0) {
      setMsg('⚠️ No hay cambios para guardar.');
      return;
    }

    setSaving(true);
    try {
      const res = await axios.put(`${BASE_URL}/api/resultados/${resultadoId}/revisar`, {
        items,
        overrideAuto
      });
      setMsg('✅ Revisión guardada');
      setEdits({});
      setDetalle(res.data?.resultado || detalle);
    } catch (e) {
      console.error('Error guardando revisión:', e.message);
      setMsg('❌ Error guardando revisión');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={container}>
      <h2 style={header}>✏️ Revisar Entrega</h2>

      <div style={{ maxWidth: 950, margin: '0 auto 12px', display: 'flex', gap: 8, alignItems: 'center' }}>
        <button onClick={() => navigate(-1)} style={ghostBtn}>⬅ Volver</button>
        <button onClick={cargar} style={ghostBtn}>🔄 Recargar</button>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
          <input type="checkbox" checked={overrideAuto} onChange={(e) => setOverrideAuto(e.target.checked)} />
          Permitir editar autocorregidas
        </label>
      </div>

      {!detalle ? (
        <p style={{ textAlign: 'center' }}>Cargando detalle...</p>
      ) : (
        <div style={{ maxWidth: 950, margin: '0 auto' }}>
          <div style={summary}>
            <div><strong>Examen:</strong> {detalle.examen?.name || '—'}</div>
            <div><strong>Estudiante:</strong> {detalle.estudiante?.name || '—'}</div>
            <div><strong>Fecha:</strong> {new Date(detalle.fecha).toLocaleString()}</div>
            <div><strong>Calificación:</strong> {detalle.calificacion} / {detalle.evaluablesCount}</div>
            <div><strong>Total ítems:</strong> {detalle.totalItems}</div>
            <div><strong>Pendientes:</strong> {pendientes}</div>
          </div>

          {(detalle.respuestas || []).map((r, idx) => (
            <div key={String(r.preguntaId?._id || r.preguntaId || idx)} style={card}>
              <div style={{ marginBottom: 6 }}>
                <strong>{idx + 1}. {r.preguntaId?.enunciado || '(enunciado no disponible)'}</strong>
              </div>
              <div style={{ opacity: 0.9, marginBottom: 6 }}>
                <em>Tipo: {r.tipo === 'opcion' ? 'Opción múltiple' : r.tipo === 'respuesta_corta' ? 'Respuesta corta' : 'Abierta'}</em>
              </div>

              {/* Mostrar lo que contestó el alumno */}
              {r.tipo === 'opcion' && (
                <div><strong>Seleccionó:</strong> {r.respuestaSeleccionada || '—'} {typeof r.esCorrecta === 'boolean' && (
                  <span style={{ marginLeft: 6, color: r.esCorrecta ? '#A3FFB0' : '#FFBABA' }}>
                    {r.esCorrecta ? '✅' : `❌ (Correcta: ${r.respuestaCorrecta || '—'})`}
                  </span>
                )}</div>
              )}

              {r.tipo !== 'opcion' && (
                <div><strong>Respuesta del estudiante:</strong> {r.respuestaTexto || '—'}</div>
              )}

              {/* Bloque de calificación manual */}
              {(r.needsManualReview === true || r.tipo === 'abierta' || (overrideAuto && typeof r.esCorrecta === 'boolean')) ? (
                <div style={reviewBox}>
                  <div style={{ marginBottom: 8, fontWeight: 'bold' }}>Calificar:</div>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <label>
                      <input
                        type="radio"
                        name={`cal-${r.preguntaId?._id || r.preguntaId}`}
                        checked={edits[String(r.preguntaId?._id || r.preguntaId)]?.esCorrecta === true}
                        onChange={() => setEdit(String(r.preguntaId?._id || r.preguntaId), 'esCorrecta', true)}
                      /> ✅ Correcta
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={`cal-${r.preguntaId?._id || r.preguntaId}`}
                        checked={edits[String(r.preguntaId?._id || r.preguntaId)]?.esCorrecta === false}
                        onChange={() => setEdit(String(r.preguntaId?._id || r.preguntaId), 'esCorrecta', false)}
                      /> ❌ Incorrecta
                    </label>
                  </div>
                  <textarea
                    placeholder="Feedback opcional para el estudiante"
                    value={edits[String(r.preguntaId?._id || r.preguntaId)]?.feedback || ''}
                    onChange={(e) => setEdit(String(r.preguntaId?._id || r.preguntaId), 'feedback', e.target.value)}
                    rows={2}
                    style={feedbackInput}
                  />
                </div>
              ) : (
                <div style={{ opacity: 0.9, marginTop: 6 }}>
                  {typeof r.esCorrecta === 'boolean'
                    ? (r.esCorrecta ? '✅ Autocorregida (correcta)' : '❌ Autocorregida (incorrecta)')
                    : '🧑‍🏫 Pendiente de revisión'}
                </div>
              )}
            </div>
          ))}

          <button onClick={guardar} disabled={saving} style={saveBtn}>
            {saving ? 'Guardando...' : '💾 Guardar revisión'}
          </button>

          {msg && <p style={{ textAlign: 'center', marginTop: 12 }}>{msg}</p>}
        </div>
      )}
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
  marginBottom: '1.2rem',
  boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
};

const summary = {
  backgroundColor: '#2628BF',
  padding: '1rem',
  borderRadius: 10,
  boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: 10,
  marginBottom: 16
};

const card = {
  backgroundColor: '#3938D2',
  padding: '1rem',
  borderRadius: '10px',
  marginBottom: '1rem',
  boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
};

const reviewBox = {
  backgroundColor: 'rgba(0,0,0,0.15)',
  border: '1px solid rgba(255,255,255,0.25)',
  padding: 10,
  borderRadius: 8,
  marginTop: 10
};

const feedbackInput = {
  width: '100%',
  marginTop: 8,
  padding: '6px 8px',
  borderRadius: 8,
  border: '1px solid #2628BF',
  color: '#000'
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

const saveBtn = {
  display: 'block',
  margin: '10px auto 0',
  backgroundColor: '#1319AC',
  color: 'white',
  border: 'none',
  padding: '0.75rem 1.5rem',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: 'bold',
  cursor: 'pointer',
  boxShadow: '0 6px 10px rgba(0,0,0,0.2)'
};

export default RevisarResultadoPage;
