import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { socket } from '../../socket/socket';
import IndicadorConexion from '../../componentes/IndicadorConexion';
import Swal from 'sweetalert2'; 
import './ListaTareas.css';

const EstudianteListaTareas = () => {
    const navigate = useNavigate();
    const location = useLocation();
    
    const datosSala = location.state?.room;
    const nombreAlumno = location.state?.studentName;
    const avatarAlumno = location.state?.studentAvatar;
    
    const [salaActualizada, setSalaActualizada] = useState(datosSala);

    useEffect(() => {
        if (!datosSala || !nombreAlumno) {
            navigate('/estudiante/sala');
            return;
        }
        
        setSalaActualizada(datosSala);
        
        // Unirse al socket
        socket.emit('estudiante:unirseASala', { salaId: datosSala.id, nombreAlumno });
        
        // ESCUCHA DE ACTUALIZACIONES
        socket.on('sala:tareaAgregada', async (data) => {
            console.log("📡 ACTUALIZACIÓN RECIBIDA:", data); // Mira esto en la consola (F12)
            
            if (data.salaId === datosSala.id && data.tasks) {
                setSalaActualizada(prev => {
                    console.log("🔄 Reemplazando tareas anteriores por nuevas...");
                    return { ...prev, tasks: data.tasks };
                });
            }
        });
        
        return () => {
            socket.emit('estudiante:salirDeSala', { salaId: datosSala.id, nombreAlumno });
            socket.off('sala:tareaAgregada');
        };
    }, [datosSala, nombreAlumno, navigate]);

    // Función para ir a Tarea Normal (Asíncrona)
    const manejarElegirTarea = (tarea) => {
        if (tarea.submissionDeadline && new Date() > new Date(tarea.submissionDeadline)) {
            Swal.fire({
                icon: "error",
                title: "⛔ Tiempo finalizado",
                text: "El tiempo para realizar este examen ha terminado.",
                confirmButtonText: "Aceptar"
            });               
            return;
        }

        navigate('/estudiante/tarea', {
            state: {
                room: salaActualizada,
                task: tarea,
                studentName: nombreAlumno,
                studentAvatar: avatarAlumno
            }
        });
    };

    // Función para ir al Juego en Vivo
    const manejarEntrarJuego = (tarea) => {
        console.log("🚀 Entrando a modo juego para:", tarea.title);
        navigate('/juego-vivo/estudiante', { 
            state: { 
                task: tarea, 
                studentName: nombreAlumno, 
                salaId: salaActualizada.id 
            } 
        });
    };

    if (!salaActualizada) return null;

    return (
        <div className="contenedor-lista-tareas">
            <div className="encabezado-alumno">
                <span className="avatar-grande">{avatarAlumno}</span>
                <h1>Hola, {nombreAlumno}</h1>
                <p>Sala: <strong>{salaActualizada.schoolName} - {salaActualizada.grade}</strong></p>
            </div>

            <h3 className="titulo-seccion">Selecciona una actividad:</h3>

            <div className="grid-tareas-alumno">
                {salaActualizada?.tasks?.map((tarea, index) => {
                    // 🔍 DETECCIÓN ROBUSTA DE TIPO DE JUEGO
                    // Verificamos multiples formas en que el backend puede enviar el dato
                    const tipo = (tarea.tipo || tarea.type || "").toLowerCase();
                    const esJuego = tipo === 'juego' || tipo === 'game' || tipo === 'live';

                    // Debug en consola para ver qué está pasando con cada tarea
                    // console.log(`Tarea ${index}: Tipo detectado: ${tipo}, ¿Es Juego?: ${esJuego}`);

                    return (
                        <div 
                            key={tarea.id} 
                            className="tarjeta-tarea-alumno"
                            style={{
                                // Si es juego, borde morado. Si no, su color normal.
                                borderLeft: `6px solid ${esJuego ? '#46178f' : (tarea.style?.primaryColor || '#ccc')}`,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '10px',
                                cursor: 'default'
                            }}
                        >
                            <div className="info-tarea-alumno">
                                <span className="numero-tarea">
                                    {esJuego ? '🎮 EN VIVO' : `Actividad #${index + 1}`}
                                </span>
                                <span className="titulo-tarea">
                                    {tarea.title || "Sin título"}
                                </span>
                                <span className="tiempo-tarea">
                                    {esJuego 
                                        ? '🔴 Esperando al profesor' 
                                        : `⏱️ Tiempo: ${Math.floor((tarea.timeLimit || 0) / 60)} min`}
                                </span>
                            </div>

                            <div style={{display: 'flex', gap: '10px', marginTop: '10px'}}>
                                
                                {/* 🛡️ LÓGICA DE BOTONES EXCLUSIVOS */}
                                {esJuego ? (
                                    // 🟣 BOTÓN SOLO PARA JUEGO
                                    <button 
                                        onClick={() => manejarEntrarJuego(tarea)}
                                        className="btn-juego-vivo" // Clase CSS recomendada
                                        style={{
                                            flex: 1,
                                            padding: '12px',
                                            backgroundColor: '#46178f',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            fontSize: '1.1rem',
                                            boxShadow: '0 4px 0 #2a0b5e',
                                            transition: 'transform 0.1s'
                                        }}
                                    >
                                        📡 UNIRSE AL JUEGO
                                    </button>
                                ) : (
                                    // 🟢 BOTÓN SOLO PARA TAREA
                                    <button 
                                        onClick={() => manejarElegirTarea(tarea)}
                                        style={{
                                            flex: 1,
                                            padding: '10px',
                                            backgroundColor: tarea.style?.primaryColor || '#10b981',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: 'bold'
                                        }}
                                    >
                                        📝 Hacer Tarea
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
            
            <button onClick={() => navigate('/')} className="boton-salir">Salir</button>
            <IndicadorConexion />
        </div>
    );
};

export default EstudianteListaTareas;