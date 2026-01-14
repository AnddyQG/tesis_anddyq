import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

function ResolverExamenPage() {
  const { examenId } = useParams();
  const [examen, setExamen] = useState(null);
  const [respuestas, setRespuestas] = useState({});
  const [calificacion, setCalificacion] = useState(null);

  //  guardar totalItems (total de preguntas) y evaluablesCount (autocorregibles ya evaluadas)
  const [totalItems, setTotalItems] = useState(null);
  const [evaluablesCount, setEvaluablesCount] = useState(null);

  const [mensaje, setMensaje] = useState('');
  const [retroalimentacion, setRetroalimentacion] = useState([]);

  const estudianteId = localStorage.getItem('userId');

  useEffect(() => {
    const cargarExamen = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/exams/${examenId}`);
        let exam = res.data?.exam || res.data;

      
        if (exam && Array.isArray(exam.questions) && exam.questions.length > 0) {
          const idsFaltantes = exam.questions
            .map(q =>
              typeof q === 'string'
                ? q
                : (q && !q.enunciado && q._id ? q._id : null)
            )
            .filter(Boolean);

          if (idsFaltantes.length > 0) {
            try {
              const qres = await axios.get(`${BASE_URL}/api/questions/by-ids`, {
                params: { ids: idsFaltantes.join(',') }
              });
              const mapa = new Map((qres.data?.questions || []).map(qq => [String(qq._id), qq]));
              exam = {
                ...exam,
                questions: exam.questions.map(q => {
                  if (typeof q === 'string') return mapa.get(String(q)) || { _id: q };
                  if (q && q._id && !q.enunciado) return mapa.get(String(q._id)) || q;
                  return q;
                })
              };
            } catch {}
          }
        }

        setExamen(exam);
      } catch (error) {
        console.error('Error al cargar examen:', error.message);
        setMensaje('❌ No se pudo cargar el examen');
      }
    };

    cargarExamen();
  }, [examenId]);

  const handleChange = (preguntaId, valor) => {
    setRespuestas(prev => ({ ...prev, [preguntaId]: valor }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');

    try {
      const payload = {
        estudianteId,
        examenId,
        respuestas: (examen?.questions || []).map((p) => {
          const valor = respuestas[p?._id] ?? '';
          if (p?.tipo === 'opcion') {
            return {
              preguntaId: p._id,
              tipo: p.tipo,
              respuestaSeleccionada: valor || null,
            };
          }
          return {
            preguntaId: p?._id,
            tipo: p?.tipo,
            respuestaTexto: valor || '',
          };
        })
      };

      const res = await axios.post(`${BASE_URL}/api/respuestas`, payload);

      setCalificacion(res.data?.calificacion ?? null);
      setRetroalimentacion(res.data?.respuestasEvaluadas || []);

      //  Guardar meta para mostrar 2/5 y no 2/3
      const total = res.data?.totalItems ?? (examen?.questions?.length ?? null);
      const evaluables = res.data?.evaluablesCount ?? null;
      setTotalItems(total);
      setEvaluablesCount(evaluables);

      setMensaje('✅ Examen enviado correctamente');
    } catch (error) {
      console.error('Error al enviar respuestas:', error.message);
      if (error.response?.status === 409) {
        setMensaje('❌ Ya has respondido este examen.');
      } else {
        setMensaje('❌ Error al enviar examen');
      }
    }
  };

  return (
    <div style={{
      backgroundColor: '#336F51',
      minHeight: '100vh',
      padding: '2rem',
      color: 'white',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h2 style={{
        backgroundColor: '#265F42',
        padding: '1rem',
        borderRadius: '10px',
        textAlign: 'center',
        marginBottom: '2rem',
        boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
      }}>
        📘 Resolver Examen
      </h2>

      {examen ? (
        <form onSubmit={handleSubmit} style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h3 style={{ textAlign: 'center', marginBottom: '2rem' }}>{examen.name || examen.titulo || 'Examen'}</h3>

          {(examen.questions || []).map((pregunta, index) => (
            <div key={pregunta?._id || index} style={questionCardStyle}>
              <strong>{index + 1}. {pregunta?.enunciado || '(pregunta no encontrada)'}</strong>

              {pregunta?.tipo && (
                <div style={{ opacity: 0.9, marginTop: 4 }}>
                  <em>
                    Tipo:{' '}
                    {pregunta.tipo === 'opcion'
                      ? 'Opción múltiple'
                      : pregunta.tipo === 'respuesta_corta'
                        ? 'Respuesta corta'
                        : 'Abierta'}
                  </em>
                </div>
              )}

              <div style={{ marginTop: '0.5rem' }}>
                {pregunta?.tipo === 'opcion' && (
                  <OpcionesAD
                    preguntaId={pregunta?._id}
                    opciones={pregunta?.opciones}
                    value={respuestas[pregunta?._id] ?? ''}
                    onChange={handleChange}
                  />
                )}

                {pregunta?.tipo === 'respuesta_corta' && (
                  <input
                    type="text"
                    placeholder="Escribe una palabra"
                    value={respuestas[pregunta?._id] ?? ''}
                    onChange={(e) => handleChange(pregunta?._id, e.target.value)}
                    required
                    style={inputStyle}
                  />
                )}

                {pregunta?.tipo === 'abierta' && (
                  <textarea
                    placeholder="Escribe tu desarrollo (se califica manualmente)"
                    value={respuestas[pregunta?._id] ?? ''}
                    onChange={(e) => handleChange(pregunta?._id, e.target.value)}
                    rows={4}
                    required
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                )}
              </div>
            </div>
          ))}

          <AnimatedButton type="submit">📤 Enviar Examen</AnimatedButton>
        </form>
      ) : (
        <p style={{ textAlign: 'center' }}>Cargando examen...</p>
      )}

      {mensaje && (
        <p style={{
          marginTop: '2rem',
          textAlign: 'center',
          fontWeight: 'bold',
          color: mensaje.includes('✅') ? '#00FF9A' : '#FFBABA'
        }}>
          {mensaje}
        </p>
      )}

      {/* Mostrar SIEMPRE sobre el total del examen */}
      {calificacion !== null && (
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <p style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
            🎯 Calificación (parcial): {calificacion} / {totalItems ?? examen?.questions?.length ?? 0}
          </p>

          {/* Línea auxiliar opcional: autocorregidas y pendientes */}
          {typeof evaluablesCount === 'number' && (totalItems ?? examen?.questions?.length ?? 0) !== evaluablesCount && (
            <p style={{ opacity: 0.9 }}>
              Autocorregidas: {calificacion} / {evaluablesCount} · Pendientes de revisión: {(totalItems ?? examen?.questions?.length ?? 0) - evaluablesCount}
            </p>
          )}
        </div>
      )}

      {retroalimentacion.length > 0 && (
        <div style={{
          backgroundColor: '#1A4F34',
          padding: '1.5rem',
          marginTop: '2rem',
          borderRadius: '12px',
          maxWidth: '800px',
          marginLeft: 'auto',
          marginRight: 'auto',
          boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
        }}>
          <h4>🔍 Retroalimentación por pregunta:</h4>
          <ul style={{ marginTop: '1rem' }}>
            {retroalimentacion.map((item, idx) => (
              <li key={idx} style={{ marginBottom: '1rem' }}>
                <strong>Pregunta {idx + 1}:</strong>{' '}
                {item.respuestaTexto
                  ? <>Tu respuesta: <strong>{item.respuestaTexto}</strong></>
                  : <>Tu respuesta: <strong>{item.respuestaSeleccionada}</strong></>
                } —{' '}
                {'esCorrecta' in item ? (
                  <span style={{ color: item.esCorrecta ? '#90EE90' : '#FFBABA' }}>
                    {item.esCorrecta ? '✅ Correcta' : `❌ Incorrecta${item.respuestaCorrecta ? ` (Correcta: ${item.respuestaCorrecta})` : ''}`}
                  </span>
                ) : (
                  <span style={{ color: '#FFD580' }}>
                    🧑‍🏫 Se revisa manualmente
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function OpcionesAD({ preguntaId, opciones, value, onChange }) {
  const ops = (opciones && typeof opciones === 'object') ? opciones : {};
  const letras = ['A', 'B', 'C', 'D'];

  return (
    <div style={{ marginTop: 8 }}>
      {letras.map((letra) => {
        const texto = ops?.[letra];
        if (!texto) return null;
        return (
          <label key={letra} style={{ display: 'block', marginTop: '0.5rem' }}>
            <input
              type="radio"
              name={preguntaId}
              value={letra}
              checked={value === letra}
              onChange={() => onChange(preguntaId, letra)}
              required
              style={{ marginRight: '0.5rem' }}
            />
            <strong>{letra})</strong> {texto}
          </label>
        );
      })}
    </div>
  );
}

/* === Estilos === */
const questionCardStyle = {
  backgroundColor: '#1A4F34',
  padding: '1.5rem',
  borderRadius: '10px',
  marginBottom: '1.5rem',
  boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
};

const inputStyle = {
  marginTop: 10,
  padding: '0.6rem 0.8rem',
  borderRadius: 8,
  border: '1px solid #265F42',
  fontSize: '1rem',
  color: '#000',
  width: '100%'
};

function AnimatedButton({ children, type = 'button' }) {
  return (
    <button
      type={type}
      style={{
        backgroundColor: '#0D3F25',
        color: 'white',
        border: 'none',
        padding: '0.75rem 1.5rem',
        borderRadius: '10px',
        fontSize: '1rem',
        fontWeight: 'bold',
        cursor: 'pointer',
        boxShadow: '0 6px 10px rgba(0,0,0,0.2)',
        transition: 'all 0.3s ease-in-out',
        display: 'block',
        margin: '2rem auto 0'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#002F16';
        e.currentTarget.style.transform = 'scale(1.05)';
        e.currentTarget.style.boxShadow = '0 8px 14px rgba(0, 0, 0, 0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '#0D3F25';
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 6px 10px rgba(0,0,0,0.2)';
      }}
    >
      {children}
    </button>
  );
}

export default ResolverExamenPage;
