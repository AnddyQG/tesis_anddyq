export function parseGeneratedQuestions(text, topic, level) {
  const match = text.match(/([\s\S]*?)\n+Respuestas:\s*\n+([\s\S]*)/i);
  if (!match) {
    console.warn('❌ No se encontró la sección de respuestas correctamente.');
    return [];
  }

  //  normalizo duplicaciones "n. n." ---
  let preguntaParte = match[1].trim();

  preguntaParte = preguntaParte.replace(/(^|\n)\s*(\d+)\.\s*\2\.\s*/g, '$1$2. ');

  const respuestaParte = match[2].trim();

  const bloques = preguntaParte
    .split(/\n\s*\d+\.\s+/) 
    .filter(Boolean)
    .map((b, i) => `${i + 1}. ${b.trim()}`); 

  const respuestas = respuestaParte
    .split('\n')
    .map(line => {
      const m = line.match(/^\s*\d+\.\s*([A-D])\s*$/i);
      return m ? m[1].toUpperCase() : null;
    })
    .filter(Boolean);

  if (respuestas.length !== bloques.length) {
    console.warn(`⚠️ Cantidad de respuestas (${respuestas.length}) no coincide con preguntas (${bloques.length})`);
  }

  const preguntas = bloques.map((bloque, i) => {
    const [preguntaLinea, ...opcionesLineas] = bloque.split('\n').map(l => l.trim());

   
    const enunciado = preguntaLinea
      .replace(/^(\d+\.)\s*\1/, '$1') 
      .replace(/^\d+\.\s*/, '')      
      .trim();

    const opciones = {};
    opcionesLineas.forEach(line => {
      const m = line.match(/^([A-D])\)\s+(.+)$/);
      if (m) opciones[m[1]] = m[2].trim();
    });

    return {
      enunciado,
      opciones,
      respuestaCorrecta: respuestas[i] || '',
      topic,
      level
    };
  });

  return preguntas.filter(p => p.enunciado && Object.keys(p.opciones).length === 4 && p.respuestaCorrecta);
}
