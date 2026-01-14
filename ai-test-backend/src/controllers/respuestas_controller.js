// src/controllers/resultado_controller.js
import { Exam } from '../models/exam_model.js';
import { Resultado } from '../models/resultado_model.js';

/** Normaliza a UNA palabra en minúsculas, sin tildes ni signos. */
const toOneWord = (s) => {
  if (!s) return '';
  const cleaned = String(s)
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')   // quita tildes
    .replace(/[^\p{L}\p{N}\s\-_\/]/gu, '');           
  const token = cleaned.trim().split(/[\s\-_\/]+/).filter(Boolean)[0] || '';
  return token;
};

/**
 * POST /api/respuestas

 * - Corrige automáticamente opción múltiple y respuesta corta (una palabra).
 * - Marca abiertas como needsManualReview (no cuentan en la nota hasta revisión).
 */
export const enviarRespuestas = async (req, res) => {
  try {
    const { estudianteId, examenId, respuestas } = req.body;

    if (!estudianteId || !examenId || !Array.isArray(respuestas)) {
      return res.status(400).json({ message: 'Faltan datos requeridos.' });
    }

    // Evita duplicados del mismo alumno sobre el mismo examen
    const yaRespondido = await Resultado.findOne({ estudiante: estudianteId, examen: examenId });
    if (yaRespondido) {
      return res.status(409).json({ message: 'Ya has respondido este examen.' });
    }

    // Carga examen con preguntas
    const examen = await Exam.findById(examenId).populate('questions');
    if (!examen) {
      return res.status(404).json({ message: 'Examen no encontrado' });
    }

    // Mapa de preguntas por id
    const mapPreg = new Map((examen.questions || []).map(q => [String(q._id), q]));

    let correctas = 0;

    const respuestasEvaluadas = respuestas.map((r) => {
      const pregunta = mapPreg.get(String(r.preguntaId));
      if (!pregunta) {
        return {
          preguntaId: r.preguntaId,
          error: 'Pregunta no encontrada'
        };
      }

      // Determinar tipo desde la pregunta (no confiar en el cliente)
      const tipo =
        pregunta.tipo ||
        (pregunta.opciones && pregunta.respuestaCorrecta
          ? 'opcion'
          : (pregunta.respuestaCortaCorrecta ? 'respuesta_corta' : 'abierta'));

      // === OPCIÓN MÚLTIPLE ===
      if (tipo === 'opcion') {
        const alumno = String(r.respuestaSeleccionada || '').toUpperCase();
        const esCorrecta = ['A', 'B', 'C', 'D'].includes(alumno) && alumno === pregunta.respuestaCorrecta;
        if (esCorrecta) correctas += 1;
        return {
          preguntaId: String(pregunta._id),
          tipo,
          respuestaSeleccionada: alumno || null,
          respuestaCorrecta: pregunta.respuestaCorrecta || null,
          esCorrecta
        };
      }

      // === RESPUESTA CORTA (una palabra) ===
      if (tipo === 'respuesta_corta') {
        const alumno = toOneWord(r.respuestaTexto || r.respuestaSeleccionada || '');
        const correcta = toOneWord(pregunta.respuestaCortaCorrecta || '');
        // Si no hay clave correcta en BD, no podemos auto-corregir => revisión manual
        if (!correcta) {
          return {
            preguntaId: String(pregunta._id),
            tipo,
            respuestaTexto: alumno || '',
            needsManualReview: true
          };
        }
        const esCorrecta = !!alumno && alumno === correcta;
        if (esCorrecta) correctas += 1;
        return {
          preguntaId: String(pregunta._id),
          tipo,
          respuestaTexto: alumno || '',
          respuestaCorrecta: correcta,
          esCorrecta
        };
      }

      // === ABIERTA (SIEMPRE revisión manual) ===
      return {
        preguntaId: String(pregunta._id),
        tipo: 'abierta',
        respuestaTexto: r.respuestaTexto || '',
        needsManualReview: true
      };
    });

    // Contadores para la nota / denominador: solo las que tienen esCorrecta boolean
    const evaluablesCount = respuestasEvaluadas.filter(x => typeof x.esCorrecta === 'boolean').length;
    const calificacion = respuestasEvaluadas.filter(x => x.esCorrecta === true).length;
    const totalItems = examen.questions.length; // total del examen (incluye abiertas)

    await Resultado.create({
      estudiante: estudianteId,
      examen: examenId,
      respuestas: respuestasEvaluadas,
      calificacion,
      evaluablesCount,
      totalItems,
      fecha: new Date()
    });

    return res.json({
      message: 'Examen evaluado correctamente',
      calificacion,
      evaluablesCount,
      totalItems,
      respuestasEvaluadas
    });

  } catch (error) {
    console.error('❌ Error al evaluar respuestas:', error);
    return res.status(500).json({ message: 'Error al evaluar examen' });
  }
};

/**
  filtra a los que aún tienen preguntas por revisar manualmente.
 */
export const listarResultadosPorExamen = async (req, res) => {
  try {
    const { examenId, onlyPending } = req.query;
    if (!examenId) return res.status(400).json({ message: 'examenId requerido' });

    const resultados = await Resultado.find({ examen: examenId })
      .populate('estudiante', 'name email')
      .sort({ createdAt: -1 });

    const data = resultados.map(r => {
      const pendientes = (r.respuestas || []).filter(x => x.needsManualReview === true).length;
      const evaluables = (r.respuestas || []).filter(x => typeof x.esCorrecta === 'boolean').length;
      const correctas = (r.respuestas || []).filter(x => x.esCorrecta === true).length;

      return {
        _id: r._id,
        estudiante: r.estudiante,
        fecha: r.fecha,
        calificacion: r.calificacion ?? correctas,
        evaluablesCount: r.evaluablesCount ?? evaluables,
        totalItems: r.totalItems ?? (r.respuestas?.length || 0),
        pendientesManual: pendientes
      };
    });

    const out = (String(onlyPending) === 'true')
      ? data.filter(d => d.pendientesManual > 0)
      : data;

    res.json({ success: true, resultados: out });
  } catch (e) {
    console.error('listarResultadosPorExamen error:', e);
    res.status(500).json({ message: 'Error listando resultados por examen' });
  }
};

/**
 * GET /api/resultados/:resultadoId
 * Detalle de una entrega (incluye enunciados y tipo) para revisión.
 */
export const obtenerResultadoPorId = async (req, res) => {
  try {
    const { resultadoId } = req.params;
    const resultado = await Resultado.findById(resultadoId)
      .populate('examen', 'name')
      .populate('respuestas.preguntaId', 'enunciado tipo');

    if (!resultado) return res.status(404).json({ message: 'Resultado no encontrado' });
    res.json({ success: true, resultado });
  } catch (e) {
    console.error('obtenerResultadoPorId error:', e);
    res.status(500).json({ message: 'Error obteniendo resultado' });
  }
};

/**
 * PUT /api/resultados/:resultadoId/revisar

 * - Recalcula la calificación (solo cuenta respuestas con esCorrecta boolean).
 */
export const revisarResultadoManual = async (req, res) => {
  try {
    const { resultadoId } = req.params;
    const { items, overrideAuto } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'items requerido' });
    }

    const resultado = await Resultado.findById(resultadoId);
    if (!resultado) return res.status(404).json({ message: 'Resultado no encontrado' });

    // índice por preguntaId
    const idxByPregunta = new Map();
    (resultado.respuestas || []).forEach((r, i) => {
      idxByPregunta.set(String(r.preguntaId), i);
    });

    for (const item of items) {
      const pid = String(item.preguntaId || '');
      if (!idxByPregunta.has(pid)) continue;
      const i = idxByPregunta.get(pid);
      const r = resultado.respuestas[i];

      // Por defecto solo tocar abiertas o pendientes; con overrideAuto=true permite tocar auto-corregidas
      const puedeEditar =
        r.tipo === 'abierta' || r.needsManualReview === true || overrideAuto === true;

      if (!puedeEditar) continue;

      if (typeof item.esCorrecta === 'boolean') {
        r.esCorrecta = item.esCorrecta;
        r.needsManualReview = false;
      }
      if (typeof item.feedback === 'string') {
        r.feedback = item.feedback;
      }
    }

    // Recalcular nota/evaluables
    let correctas = 0;
    let evaluables = 0;
    for (const r of resultado.respuestas) {
      if (typeof r.esCorrecta === 'boolean') {
        evaluables += 1;
        if (r.esCorrecta) correctas += 1;
      }
    }
    resultado.calificacion = correctas;
    resultado.evaluablesCount = evaluables;
    resultado.totalItems = resultado.totalItems || (resultado.respuestas?.length || 0);

    await resultado.save();

    const refrescado = await Resultado.findById(resultadoId)
      .populate('examen', 'name')
      .populate('respuestas.preguntaId', 'enunciado tipo');

    res.json({
      success: true,
      message: 'Revisión guardada',
      calificacion: refrescado.calificacion,
      evaluablesCount: refrescado.evaluablesCount,
      totalItems: refrescado.totalItems,
      resultado: refrescado
    });
  } catch (e) {
    console.error('revisarResultadoManual error:', e);
    res.status(500).json({ message: 'Error guardando revisión' });
  }
};

/**
 * GET /api/resultados/estudiante/:estudianteId
 * Historial de resultados para un estudiante.
 */
export const obtenerResultadosPorEstudiante = async (req, res) => {
  const { estudianteId } = req.params;

  try {
    const resultados = await Resultado.find({ estudiante: estudianteId })
      .populate('examen', 'name')
      .populate({
        path: 'respuestas.preguntaId',
        select: 'enunciado'
      })
      .sort({ fecha: -1 });

    res.json({ resultados });
  } catch (error) {
    console.error('❌ Error al obtener historial:', error);
    res.status(500).json({ message: 'Error al obtener historial de resultados' });
  }
};
