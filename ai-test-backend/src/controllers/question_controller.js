// src/controllers/question_controller.js
import { generateWithOllama } from '../services/ollama_service.js';
import { Question } from '../models/question_model.js';

const toOneWord = (s) => {
  if (!s) return '';
  const cleaned = String(s)
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // quita tildes
    .replace(/[^\p{L}\p{N}\s\-_\/]/gu, '');         
  const token = cleaned.trim().split(/[\s\-_\/]+/).filter(Boolean)[0] || '';
  return token;
};

// ==============================
// DELETE: Eliminar pregunta por ID
// ==============================
export const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Question.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Pregunta no encontrada' });
    }
    res.json({ success: true, message: 'Pregunta eliminada correctamente' });
  } catch (error) {
    console.error('Error al eliminar pregunta:', error.message);
    res.status(500).json({ success: false, message: 'Error al eliminar pregunta' });
  }
};

// ===============================================
// GET: Obtener todas las preguntas (filtros opcionales)
// ===============================================
export const getAllQuestions = async (req, res) => {
  try {
    const filters = {};
    if (req.query.topic) filters.topic = new RegExp(req.query.topic, 'i');
    if (req.query.level) filters.level = new RegExp(req.query.level, 'i');
    if (req.query.tipo) filters.tipo = req.query.tipo; // opcion | respuesta_corta | abierta

    const questions = await Question.find(filters).sort({ createdAt: -1 });
    res.json({ success: true, questions });
  } catch (error) {
    console.error('Error al obtener preguntas:', error.message);
    res.status(500).json({ success: false, message: 'Error al obtener preguntas' });
  }
};

// ===============================================================
// GET: Aleatorias mezcladas por tipo desde BD
// ===============================================================
export const getRandomMixedQuestions = async (req, res) => {
  try {
    const count = Math.max(1, parseInt(req.query.count ?? '3', 10));
    const { topic, level } = req.query;

    const baseMatch = {};
    if (topic) baseMatch.topic = new RegExp(topic, 'i');
    if (level) baseMatch.level = new RegExp(level, 'i');

    const base = Math.floor(count / 3);
    const remainder = count % 3;
    const targetByType = {
      opcion: base + (remainder > 0 ? 1 : 0),
      respuesta_corta: base + (remainder > 1 ? 1 : 0),
      abierta: base
    };

    const sampleByType = async (tipo, size) => {
      if (size <= 0) return [];
      return await Question.aggregate([
        { $match: { ...baseMatch, tipo } },
        { $sample: { size } }
      ]);
    };

    let seleccion = [];
    const bloques = await Promise.all([
      sampleByType('opcion', targetByType.opcion),
      sampleByType('respuesta_corta', targetByType.respuesta_corta),
      sampleByType('abierta', targetByType.abierta),
    ]);
    bloques.forEach(arr => { seleccion = seleccion.concat(arr); });

    if (seleccion.length < count) {
      const faltan = count - seleccion.length;
      const pool = await Question.aggregate([
        { $match: baseMatch },
        { $sample: { size: faltan * 3 } }
      ]);
      const ya = new Set(seleccion.map(x => String(x._id)));
      for (const q of pool) {
        if (seleccion.length >= count) break;
        if (!ya.has(String(q._id))) {
          seleccion.push(q);
          ya.add(String(q._id));
        }
      }
    }

    if (seleccion.length > count) seleccion = seleccion.slice(0, count);

    // Shuffle
    for (let i = seleccion.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [seleccion[i], seleccion[j]] = [seleccion[j], seleccion[i]];
    }

    res.json({ success: true, count: seleccion.length, questions: seleccion });
  } catch (error) {
    console.error('Error en aleatorias mezcladas:', error.message);
    res.status(500).json({ success: false, message: 'Error al obtener preguntas aleatorias' });
  }
};

// =====================================================================
// POST: Generar preguntas con IA (SOLO TIPO "opcion") 
// =====================================================================
export const generateQuestions = async (req, res) => {
  try {
    const { topic, level, count } = req.body;
    const cantidad = Math.max(1, Number(count) || 5);

    const prompt = `
Genera EXACTAMENTE ${cantidad} preguntas de opción múltiple (A-D) en español sobre "${topic}" para el nivel "${level}".
DEVUELVE EL RESULTADO EN FORMATO NDJSON: una línea JSON por pregunta, sin texto adicional ni encabezados.

Cada línea DEBE tener este esquema:
{"tipo":"opcion","enunciado":"...","opciones":{"A":"...","B":"...","C":"...","D":"..."},"respuestaCorrecta":"A|B|C|D","topic":"${topic}","level":"${level}"}

Reglas:
- EXACTAMENTE ${cantidad} líneas JSON válidas (una por pregunta).
- Las 4 opciones deben ser plausibles; SOLO una correcta (A-D).
- No incluyas numeración ("1.", "2.", ...), ni sección "Respuestas".
- No uses markdown ni texto extra fuera del JSON.
`;

    const raw = await generateWithOllama(prompt);

    const lines = String(raw)
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0);

    const docs = [];
    for (const line of lines) {
      try {
        const obj = JSON.parse(line);
        const ok =
          obj &&
          obj.tipo === 'opcion' &&
          obj.enunciado &&
          obj.opciones &&
          obj.opciones.A &&
          obj.opciones.B &&
          obj.opciones.C &&
          obj.opciones.D &&
          ['A', 'B', 'C', 'D'].includes(obj.respuestaCorrecta);

        if (!ok) continue;

        docs.push({
          enunciado: obj.enunciado,
          tipo: 'opcion',
          opciones: {
            A: obj.opciones.A,
            B: obj.opciones.B,
            C: obj.opciones.C,
            D: obj.opciones.D,
          },
          respuestaCorrecta: obj.respuestaCorrecta,
          topic: obj.topic || topic,
          level: obj.level || level,
        });
      } catch {
       
      }
    }

    if (docs.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'La IA no devolvió preguntas válidas en formato JSON.',
      });
    }

    const finalDocs = docs.slice(0, cantidad);
    const inserted = await Question.insertMany(finalDocs);

    res.json({ success: true, questions: inserted });
  } catch (error) {
    console.error('Error al generar preguntas (opción):', error.message);
    res.status(500).json({ success: false, message: 'Error al generar preguntas' });
  }
};

// === SOLO RESPUESTA CORTA (una sola palabra) ===
export const generateShortQuestions = async (req, res) => {
  try {
    const { topic, level, count } = req.body;
    const cantidad = Math.max(1, Number(count) || 3);

    const prompt = `
Genera EXACTAMENTE ${cantidad} preguntas de RESPUESTA CORTA en español sobre "${topic}" para el nivel "${level}".

FORMATO DE SALIDA (NDJSON: 1 JSON por línea, sin encabezados, sin markdown):
{"tipo":"respuesta_corta","enunciado":"...", "respuestaCortaCorrecta":"<una sola palabra en minusculas, sin tildes ni signos>", "topic":"${topic}","level":"${level}"}

Reglas:
- EXACTAMENTE ${cantidad} líneas JSON válidas.
- "respuestaCortaCorrecta" debe ser UNA sola palabra (ej.: "recursion", "polimorfismo", "compilador").
- Redacta el ENUNCIADO para que se responda con UNA palabra (agrega al final "(respuesta de una palabra)").
- No incluyas definiciones largas en la respuesta; la definición va en el enunciado si hace falta.
`;

    const raw = await generateWithOllama(prompt);
    const lines = String(raw).split('\n').map(l => l.trim()).filter(Boolean);

    const docs = [];
    for (const line of lines) {
      try {
        const obj = JSON.parse(line);
        if (obj.tipo !== 'respuesta_corta') continue;
        if (!obj.enunciado || !obj.respuestaCortaCorrecta) continue;

        const one = toOneWord(obj.respuestaCortaCorrecta);
        if (!one) continue;

        docs.push({
          enunciado: obj.enunciado,
          tipo: 'respuesta_corta',
          respuestaCortaCorrecta: one,
          topic: obj.topic || topic,
          level: obj.level || level,
        });
      } catch {}
    }

    if (docs.length === 0) {
      return res.status(400).json({ success: false, message: 'La IA no devolvió preguntas válidas (respuesta corta).' });
    }

    const inserted = await Question.insertMany(docs.slice(0, cantidad));
    res.json({ success: true, questions: inserted });
  } catch (error) {
    console.error('Error al generar RESPUESTA CORTA:', error.message);
    res.status(500).json({ success: false, message: 'Error al generar respuesta corta' });
  }
};

// === SOLO ABIERTA ===
export const generateOpenQuestions = async (req, res) => {
  try {
    const { topic, level, count } = req.body;
    const cantidad = Math.max(1, Number(count) || 3);

    const prompt = `
Genera EXACTAMENTE ${cantidad} preguntas ABIERTAS en español sobre "${topic}" para el nivel "${level}". 
Deben requerir análisis/argumentación (se califican manualmente).

FORMATO DE SALIDA ESTRICTO (NDJSON: 1 JSON por línea, sin encabezados, sin markdown):
{"tipo":"abierta","enunciado":"...", "topic":"${topic}","level":"${level}"}

Reglas:
- EXACTAMENTE ${cantidad} líneas JSON válidas.
- Enunciados claros y que inviten a desarrollar ideas.
`;

    const raw = await generateWithOllama(prompt);
    const lines = String(raw).split('\n').map(l => l.trim()).filter(Boolean);

    const docs = [];
    for (const line of lines) {
      try {
        const obj = JSON.parse(line);
        if (obj.tipo !== 'abierta') continue;
        if (!obj.enunciado) continue;

        docs.push({
          enunciado: obj.enunciado,
          tipo: 'abierta',
          topic: obj.topic || topic,
          level: obj.level || level,
        });
      } catch {}
    }

    if (docs.length === 0) {
      return res.status(400).json({ success: false, message: 'La IA no devolvió preguntas válidas (abierta).' });
    }

    const inserted = await Question.insertMany(docs.slice(0, cantidad));
    res.json({ success: true, questions: inserted });
  } catch (error) {
    console.error('Error al generar ABIERTAS:', error.message);
    res.status(500).json({ success: false, message: 'Error al generar abiertas' });
  }
};

// === MIXTO con reintento por tipo: opcion + respuesta_corta + abierta ===
export const generateMixedQuestions = async (req, res) => {
  try {
    const { topic, level, count } = req.body;
    const cantidad = Math.max(1, Number(count) || 3);

    const base = Math.floor(cantidad / 3);
    const remainder = cantidad % 3;
    const targetByType = {
      opcion: base + (remainder > 0 ? 1 : 0),
      respuesta_corta: base + (remainder > 1 ? 1 : 0),
      abierta: base,
    };

    // Helper: pedir N preguntas de un tipo concreto (NDJSON)
    const genByType = async (tipo, n) => {
      if (n <= 0) return [];
      let prompt = '';
      if (tipo === 'opcion') {
        prompt = `
Genera EXACTAMENTE ${n} preguntas de opción múltiple (A-D) en español sobre "${topic}" para el nivel "${level}".
Formato NDJSON (una línea JSON por pregunta, sin texto extra):
{"tipo":"opcion","enunciado":"...","opciones":{"A":"...","B":"...","C":"...","D":"..."},"respuestaCorrecta":"A|B|C|D","topic":"${topic}","level":"${level}"}
Reglas:
- ${n} líneas JSON válidas.
- Opciones plausibles, una correcta coherente.
- Sin markdown, sin encabezados ni comentarios.
        `.trim();
      } else if (tipo === 'respuesta_corta') {
        prompt = `
Genera EXACTAMENTE ${n} preguntas de RESPUESTA CORTA en español sobre "${topic}" para el nivel "${level}".
Formato NDJSON (una línea JSON por pregunta, sin texto extra):
{"tipo":"respuesta_corta","enunciado":"...", "respuestaCortaCorrecta":"<una sola palabra en minusculas, sin tildes ni signos>", "topic":"${topic}","level":"${level}"}
Reglas:
- ${n} líneas JSON válidas.
- "respuestaCortaCorrecta" UNA sola palabra (minúsculas, sin tildes ni signos).
- El enunciado debe pedir explícitamente "(respuesta de una palabra)" si es necesario para guiar.
- Sin markdown, sin encabezados.
        `.trim();
      } else { // abierta
        prompt = `
Genera EXACTAMENTE ${n} preguntas ABIERTAS en español sobre "${topic}" para el nivel "${level}" que requieran análisis/argumentación.
Formato NDJSON (una línea JSON por pregunta, sin texto extra):
{"tipo":"abierta","enunciado":"...", "topic":"${topic}","level":"${level}"}
Reglas:
- ${n} líneas JSON válidas.
- Enunciados claros que pidan desarrollar ideas. Se califican manualmente.
- Sin markdown, sin encabezados.
        `.trim();
      }

      const raw = await generateWithOllama(prompt);
      const lines = String(raw).split('\n').map(l => l.trim()).filter(Boolean);

      const arr = [];
      for (const line of lines) {
        try {
          const obj = JSON.parse(line);
          if (obj.tipo === 'opcion') {
            if (!obj.opciones || !obj.opciones.A || !obj.opciones.B || !obj.opciones.C || !obj.opciones.D) continue;
            if (!['A','B','C','D'].includes(obj.respuestaCorrecta)) continue;
            arr.push({
              enunciado: obj.enunciado,
              tipo: 'opcion',
              opciones: { A: obj.opciones.A, B: obj.opciones.B, C: obj.opciones.C, D: obj.opciones.D },
              respuestaCorrecta: obj.respuestaCorrecta,
              topic: obj.topic || topic,
              level: obj.level || level,
            });
          } else if (obj.tipo === 'respuesta_corta') {
            if (!obj.enunciado || !obj.respuestaCortaCorrecta) continue;
            const one = toOneWord(obj.respuestaCortaCorrecta);
            if (!one) continue;
            arr.push({
              enunciado: obj.enunciado,
              tipo: 'respuesta_corta',
              respuestaCortaCorrecta: one,
              topic: obj.topic || topic,
              level: obj.level || level,
            });
          } else if (obj.tipo === 'abierta') {
            if (!obj.enunciado) continue;
            arr.push({
              enunciado: obj.enunciado,
              tipo: 'abierta',
              topic: obj.topic || topic,
              level: obj.level || level,
            });
          }
        } catch { /* línea no JSON válida */ }
      }
      return arr.slice(0, n);
    };

    // 1) Primer intento: prompt mixto
    const promptMixto = `
Eres un generador de ítems educativos. Genera exactamente ${cantidad} preguntas en español sobre "${topic}" para el nivel "${level}" distribuidas por tipo así:
- opcion: ${targetByType.opcion}
- respuesta_corta: ${targetByType.respuesta_corta}
- abierta: ${targetByType.abierta}

Formato NDJSON (una línea JSON por pregunta, sin texto extra ni encabezados).
Esquemas:
{"tipo":"opcion","enunciado":"...", "opciones":{"A":"...","B":"...","C":"...","D":"..."},"respuestaCorrecta":"A|B|C|D","topic":"${topic}","level":"${level}"}
{"tipo":"respuesta_corta","enunciado":"...", "respuestaCortaCorrecta":"<una sola palabra en minusculas, sin tildes ni signos>", "topic":"${topic}","level":"${level}"}
{"tipo":"abierta","enunciado":"...", "topic":"${topic}","level":"${level}"}

Reglas:
- EXACTAMENTE ${cantidad} líneas JSON válidas, una por pregunta.
- Nada de texto fuera de esas líneas (sin markdown, sin encabezados).
- En "opcion": opciones plausibles y solo una correcta coherente.
- En "respuesta_corta": la respuesta DEBE ser UNA sola palabra (minúsculas, sin tildes ni signos).
- En "abierta": enunciados que pidan análisis/argumento. Se califican manualmente.
`.trim();

    const raw = await generateWithOllama(promptMixto);
    const lines = String(raw).split('\n').map(l => l.trim()).filter(l => l.length > 0);

    // 2) Parsear primer intento
    const docs = [];
    const got = { opcion: 0, respuesta_corta: 0, abierta: 0 };
    const seenEnun = new Set(); // dedupe por enunciado

    const tryPush = (objDoc) => {
      const key = (objDoc.enunciado || '').trim().toLowerCase();
      if (!key || seenEnun.has(key)) return;
      seenEnun.add(key);
      docs.push(objDoc);
      got[objDoc.tipo] = (got[objDoc.tipo] || 0) + 1;
    };

    for (const line of lines) {
      try {
        const obj = JSON.parse(line);

        if (obj.tipo === 'opcion') {
          if (!obj.opciones || !obj.opciones.A || !obj.opciones.B || !obj.opciones.C || !obj.opciones.D) continue;
          if (!['A','B','C','D'].includes(obj.respuestaCorrecta)) continue;
          tryPush({
            enunciado: obj.enunciado,
            tipo: 'opcion',
            opciones: { A: obj.opciones.A, B: obj.opciones.B, C: obj.opciones.C, D: obj.opciones.D },
            respuestaCorrecta: obj.respuestaCorrecta,
            topic: obj.topic || topic,
            level: obj.level || level,
          });
        } else if (obj.tipo === 'respuesta_corta') {
          if (!obj.enunciado || !obj.respuestaCortaCorrecta) continue;
          const one = toOneWord(obj.respuestaCortaCorrecta);
          if (!one) continue;
          tryPush({
            enunciado: obj.enunciado,
            tipo: 'respuesta_corta',
            respuestaCortaCorrecta: one,
            topic: obj.topic || topic,
            level: obj.level || level,
          });
        } else if (obj.tipo === 'abierta') {
          if (!obj.enunciado) continue;
          tryPush({
            enunciado: obj.enunciado,
            tipo: 'abierta',
            topic: obj.topic || topic,
            level: obj.level || level,
          });
        }
      } catch { /* línea no JSON válida */ }
    }

    // 3) Reintento por tipo si faltan
    for (const tipo of ['opcion', 'respuesta_corta', 'abierta']) {
      const faltanTipo = Math.max(0, (targetByType[tipo] || 0) - (got[tipo] || 0));
      if (faltanTipo > 0) {
        const extra = await genByType(tipo, faltanTipo);
        for (const q of extra) {
          if (docs.length >= cantidad) break;
          tryPush(q);
        }
      }
    }

    // 4) Si aún faltan, completa con opción múltiple
    if (docs.length < cantidad) {
      const faltan = cantidad - docs.length;
      const extra = await genByType('opcion', faltan);
      for (const q of extra) {
        if (docs.length >= cantidad) break;
        tryPush(q);
      }
    }

    if (docs.length === 0) {
      return res.status(400).json({ success: false, message: 'La IA no devolvió preguntas válidas en formato JSON' });
    }

    // 5) Cortar al tamaño pedido
    const finalDocs = docs.slice(0, cantidad);

    const inserted = await Question.insertMany(finalDocs);
    res.json({ success: true, generated: inserted.length, questions: inserted });
  } catch (error) {
    console.error('Error al generar preguntas mixtas:', error.message);
    res.status(500).json({ success: false, message: 'Error al generar preguntas mixtas' });
  }
};

// obtener preguntas por IDs 
export const getByIds = async (req, res) => {
  try {
    const ids = String(req.query.ids || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (ids.length === 0) return res.json({ success: true, questions: [] });

    const questions = await Question.find({ _id: { $in: ids } });
    res.json({ success: true, questions });
  } catch (e) {
    console.error('getByIds error:', e.message);
    res.status(500).json({ success: false, message: 'Error obteniendo preguntas por IDs' });
  }
};
