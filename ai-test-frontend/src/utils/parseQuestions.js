export function parseGeneratedQuestions(texto) {
  const preguntas = [];

  // Elimina la sección de respuestas del texto
  const sinRespuestas = texto.split('Respuestas:')[0];

  const bloques = sinRespuestas.trim().split(/\n(?=\d+\.\s)/);

  for (let bloque of bloques) {
    const matchPregunta = bloque.match(/^\d+\.\s*(.*)/);
    if (!matchPregunta) continue;

    const preguntaTexto = matchPregunta[1].trim();
    const opcionesMatch = bloque.match(/A\)\s*(.*)\nB\)\s*(.*)\nC\)\s*(.*)\nD\)\s*(.*)/);

    if (opcionesMatch) {
      preguntas.push({
        pregunta: preguntaTexto,
        opciones: {
          A: opcionesMatch[1].trim(),
          B: opcionesMatch[2].trim(),
          C: opcionesMatch[3].trim(),
          D: opcionesMatch[4].trim(),
        },
        respuestaCorrecta: null, 
        seleccionada: null,
      });
    }
  }

  return preguntas;
}
