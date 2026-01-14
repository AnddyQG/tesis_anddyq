import React, { useEffect, useState } from 'react';
import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

function HistorialResultadosPage() {
  const estudianteId = localStorage.getItem('userId');
  const [items, setItems] = useState([]);
  const [expanded, setExpanded] = useState({}); // { resultadoId: bool }
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const cargar = async () => {
      setLoading(true);
      setMsg('');
      try {
        const res = await axios.get(`${BASE_URL}/api/respuestas/historial/${estudianteId}`);
        const arr = Array.isArray(res.data?.resultados) ? res.data.resultados : [];

        
        const limpiados = arr.map((r) => {
          const seen = new Set();
          const respuestas = (Array.isArray(r.respuestas) ? r.respuestas : []).filter((x) => {
            const pid = String(x?.preguntaId?._id || x?.preguntaId || '');
            if (!pid) return true;           // si no hay id, no filtramos
            if (seen.has(pid)) return false; // evita duplicados
            seen.add(pid);
            return true;
          });
          return { ...r, respuestas };
        });

        setItems(limpiados);
      } catch (e) {
        console.error('Error cargando historial:', e.message);
        setMsg('❌ No se pudo cargar el historial');
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, [estudianteId]);

  const toggle = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div style={container}>
      <h2 style={header}>📊 Historial de Evaluaciones</h2>

      {loading && <p style={{ textAlign: 'center' }}>Cargando...</p>}
      {msg && <p style={{ textAlign: 'center' }}>{msg}</p>}

      {!loading && items.length === 0 && <p style={{ textAlign: 'center' }}>No hay resultados aún.</p>}

      {items.map((resul) => {
        const rid = String(resul._id);
        const totalEvaluables = resul.evaluablesCount ?? (resul.respuestas?.filter(x => typeof x.esCorrecta === 'boolean').length || 0);
        const nota = resul.calificacion ?? (resul.respuestas?.filter(x => x.esCorrecta === true).length || 0);
        const fecha = resul.fecha ? new Date(resul.fecha).toLocaleString() : '—';

        return (
          <div key={rid} style={card}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12 }}>
              <div>
                <div><strong>📘 {resul.examen?.name || 'Examen'}</strong></div>
                <div style={{ opacity: 0.9 }}>🕒 Fecha: {fecha}</div>
                <div style={{ marginTop: 6 }}>
                  <strong>🎯 Calificación:</strong> {nota} / {totalEvaluables}
                  {typeof resul.totalItems === 'number' && (
                    <span style={{ marginLeft: 6, opacity: 0.85 }}>({resul.totalItems} ítems totales)</span>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'start', gap: 8 }}>
                <button onClick={() => toggle(rid)} style={ghostBtn}>
                  {expanded[rid] ? '👁️‍🗨️ Ocultar respuestas' : '🧐 Ver respuestas'}
                </button>
              </div>
            </div>

            {expanded[rid] && (
              <div style={{ marginTop: 12 }}>
                {(resul.respuestas || []).map((r, idx) => {
                  const pid = String(r?.preguntaId?._id || r?.preguntaId || `${rid}-${idx}`);
                  const enunciado = r?.preguntaId?.enunciado || '(enunciado no disponible)';
                  const tipo = r?.tipo || r?.preguntaId?.tipo || 'abierta';

                  // Qué mostrar como "tu respuesta"
                  let tuRespuesta = '';
                  if (tipo === 'opcion') {
                    tuRespuesta = r?.respuestaSeleccionada ? r.respuestaSeleccionada : '—';
                  } else {
                    tuRespuesta = r?.respuestaTexto ? r.respuestaTexto : '—';
                  }

                  // Estado de corrección
                  let estado;
                  if (typeof r?.esCorrecta === 'boolean') {
                    estado = r.esCorrecta
                      ? <span style={{ color: '#A3FFB0' }}>✅ Correcta</span>
                      : <span style={{ color: '#FFBABA' }}>❌ Incorrecta</span>;
                  } else if (r?.needsManualReview === true) {
                    estado = <span style={{ color: '#FFD580' }}>🧑‍🏫 Pendiente de revisión</span>;
                  } else {
                    // fallback
                    estado = <span style={{ color: '#FFD580' }}>🧑‍🏫 Pendiente de revisión</span>;
                  }

                  return (
                    <div key={pid} style={answerBlock}>
                      <div style={{ marginBottom: 6 }}>
                        <strong>Pregunta {idx + 1}:</strong> {enunciado}
                      </div>
                      <div style={{ opacity: 0.9, marginBottom: 6 }}>
                        <em>Tipo: {tipo === 'opcion' ? 'Opción múltiple' : tipo === 'respuesta_corta' ? 'Respuesta corta' : 'Abierta'}</em>
                      </div>

                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <div>
                          <strong>Tu respuesta:</strong> {tuRespuesta}
                        </div>

                        {/* Estado */}
                        <div>— {estado}</div>

                        {/* Si es incorrecta y hay clave correcta de opción o corta, muéstrala */}
                        {tipo === 'opcion' && r?.esCorrecta === false && r?.respuestaCorrecta && (
                          <div style={{ opacity: 0.9 }}>
                            <span> | Respuesta correcta: <strong>{r.respuestaCorrecta}</strong></span>
                          </div>
                        )}
                        {tipo === 'respuesta_corta' && r?.esCorrecta === false && r?.respuestaCorrecta && (
                          <div style={{ opacity: 0.9 }}>
                            <span> | Respuesta correcta: <strong>{r.respuestaCorrecta}</strong></span>
                          </div>
                        )}

                        {/* Feedback (profe ) */}
                        {typeof r?.feedback === 'string' && r.feedback.trim().length > 0 && (
                          <div style={{ opacity: 0.9, width: '100%' }}>
                            <small><em>Feedback: {r.feedback}</em></small>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}


const container = {
  backgroundColor: '#336F51',  
  minHeight: '100vh',
  padding: '2rem',
  color: 'white',
  fontFamily: 'Arial, sans-serif'
};

const header = {
  backgroundColor: '#28523F',  
  padding: '1rem',
  borderRadius: '10px',
  textAlign: 'center',
  marginBottom: '2rem',
  boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
};

const card = {
  backgroundColor: '#2A5F46',  
  padding: '1.2rem',
  borderRadius: '10px',
  marginBottom: '1rem',
  boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
};

const ghostBtn = {
  background: 'transparent',
  color: 'white',
  border: '2px solid #8CF2BD',  
  padding: '0.45rem 0.9rem',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 'bold',
  transition: '0.3s'
};

const answerBlock = {
  backgroundColor: 'rgba(0,0,0,0.15)',
  border: '1px solid rgba(255,255,255,0.25)',
  padding: 10,
  borderRadius: 8,
  marginTop: 10
};


export default HistorialResultadosPage;
