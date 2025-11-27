const db = require("../configuracion/baseDeDatos");

// ✅ FUNCIÓN CORREGIDA
const ingresarSala = async (req, res) => {
  const { codigoSala } = req.body;
  try {
    // 1. Buscar la sala
    const [salas] = await db.query(
      "SELECT * FROM salas WHERE codigo_sala = ?",
      [codigoSala]
    );

    if (salas.length === 0) {
      return res.json({
        success: false,
        message: "Sala no encontrada. Revisa el código.",
      });
    }
    const sala = salas[0];

    // 2. Buscar las tareas de esa sala
    const [tareas] = await db.query("SELECT * FROM tareas WHERE sala_id = ?", [
      sala.id,
    ]);

    if (tareas.length === 0) {
      return res.json({
        success: false,
        message: "Esta sala no tiene tareas activas.",
      });
    }

    // 3. Procesar las tareas para el frontend
    const tareasProcesadas = tareas.map((t) => {
      let preguntas = [];
      try {
        preguntas =
          typeof t.preguntas_json === "string"
            ? JSON.parse(t.preguntas_json)
            : t.preguntas_json;
      } catch (e) {
        preguntas = [];
      }

      return {
        id: t.id,

        // 👇👇 AQUÍ ESTÁ LA CORRECCIÓN CLAVE 👇👇
        title: t.titulo, // Aseguramos que llegue el título
        tipo: t.tipo, // CRUCIAL: Dice si es 'juego' o 'tarea'
        live_estado: t.live_estado, // CRUCIAL: Para saber si el juego está activo
        live_indice: t.live_indice, // Para saber en qué pregunta van
        // 👆👆 FIN DE LA CORRECCIÓN 👆👆

        questions: preguntas,
        timeLimit: t.tiempo_limite,
        style: { theme: t.tema_estilo, primaryColor: t.color_primario },
        submissionDeadline: t.fecha_limite,
      };
    });

    // 4. Armar la respuesta final
    const datosSala = {
      id: sala.id,
      roomCode: sala.codigo_sala,
      schoolName: sala.nombre_escuela,
      grade: sala.grado,
      tasks: tareasProcesadas,
    };

    res.json({ success: true, room: datosSala });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error del servidor" });
  }
};

// Función auxiliar para comparar nombres (sin cambios)
const esNombreParecido = (nombreInput, nombreReal) => {
  const input = nombreInput
    .toLowerCase()
    .trim()
    .split(" ")
    .filter((x) => x);
  const real = nombreReal.toLowerCase().trim().split(" ");

  if (input.length === 1) return real.some((p) => p.startsWith(input[0]));

  let coincidencias = 0;
  input.forEach((parteInput) => {
    if (real.some((palabraReal) => palabraReal.startsWith(parteInput)))
      coincidencias++;
  });

  return coincidencias >= Math.min(input.length, 2);
};

// Función para guardar notas (sin cambios)
const enviarResultados = async (req, res) => {
  const { tareaId, nombre, avatar, puntaje, respuestas } = req.body;
  try {
    const respuestasString = JSON.stringify(respuestas);

    // Guardar resultado
    await db.query(
      "INSERT INTO resultados (tarea_id, nombre_estudiante, avatar_estudiante, puntaje, respuestas_json) VALUES (?, ?, ?, ?, ?)",
      [tareaId, nombre, avatar, puntaje, respuestasString]
    );

    // Marcar asistencia
    const [tareaRows] = await db.query(
      "SELECT sala_id FROM tareas WHERE id = ?",
      [tareaId]
    );
    if (tareaRows.length > 0) {
      const salaId = tareaRows[0].sala_id;
      const [listaOficial] = await db.query(
        "SELECT * FROM lista_alumnos WHERE sala_id = ?",
        [salaId]
      );

      const alumnoEncontrado = listaOficial.find((alumno) =>
        esNombreParecido(nombre, alumno.nombre_completo)
      );

      if (alumnoEncontrado) {
        await db.query(
          "UPDATE lista_alumnos SET presente = TRUE WHERE id = ?",
          [alumnoEncontrado.id]
        );
        console.log(
          `✅ Asistencia marcada: ${alumnoEncontrado.nombre_completo}`
        );
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error guardando notas" });
  }
};

module.exports = { ingresarSala, enviarResultados };
