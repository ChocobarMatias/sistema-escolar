import React, { useState } from 'react';
import Header from '../componentes/Header'; 
import Footer from '../componentes/Footer';
import CuentoDetalle from './CuentoDetalle'; 

import "../Style/Cuentos.css";

const data = [
  {
    categoria: "Animales Cuentos y Fabulas",
    cuentos: [
      { id: "liebre-tortuga", titulo: "La Liebre y la Tortuga", imagen: "/img/liebre-tortuga.jpeg" },
      { id: "leon-raton", titulo: "El León y el Ratón", imagen: "/img/leon-raton.jpeg" },
      { id: "cigarra-hormiga", titulo: "La Cigarra y la Hormiga", imagen: "/img/cigarra-hormiga.jpeg" },
      { id: "patito-feo", titulo: "El Patito Feo", imagen: "/img/patito-feo.jpeg" }
    ]
  },
  {
    categoria: "Princesas",
    cuentos: [
      { id: "bella-durmiente", titulo: "La Bella Durmiente", imagen: "/img/bella-durmiente.jpeg" },
      { id: "cenicienta", titulo: "Cenicienta", imagen: "/img/cenicienta.jpeg" },
      { id: "rapunzel", titulo: "Rapunzel", imagen: "/img/rapunzel.jpeg" },
      { id: "princesa-guisante", titulo: "La Princesa y el Guisante", imagen: "/img/princesa-guisante.jpeg" }
    ]
  },
  {
    categoria: "Clásicos",
    cuentos: [
      { id: "caperucita", titulo: "Caperucita Roja", imagen: "/img/caperucita.jpeg" },
      { id: "tres-cerditos", titulo: "Los Tres Cerditos", imagen: "/img/cerditos.jpeg" },
      { id: "hansel-gretel", titulo: "Hansel y Gretel", imagen: "/img/hansel-gretel.jpeg" },
      { id: "blancanieves", titulo: "Blancanieves", imagen: "/img/blancanieves.jpeg" }
    ]
  },
  {
    categoria: "Para Dormir",
    cuentos: [
      { id: "gigante-nubes", titulo: "El Gato que Contaba Nubes", imagen: "/img/nubes-gato.jpeg" }, 
      { id: "linterna-magica", titulo: "La Linterna Mágica", imagen: "/img/linterna.jpeg" },
      { id: "arbol-secretos", titulo: "El Árbol que Guardaba Secretos", imagen: "/img/arbol.jpeg" },
      { id: "pluma-sueno", titulo: "Ricitos de oro y los tres osos", imagen: "/img/ricitos.jpeg" }
    ]
  }
];


export default function Cuentos() {
  
 
  const [idSeleccionado, setIdSeleccionado] = useState(null);


  if (idSeleccionado) {
    return (
      <>
        <Header />
        
        <CuentoDetalle 
           id={idSeleccionado} 
           volver={() => setIdSeleccionado(null)} 
        />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="cuentos-container">
      
        <img 
          src="./imagenCuentos/seccioncuento.png" 
          alt="Saltamontes feliz saltando" 
          className="mascota-cabecera" 
        />

        <h1 className="titulo">Biblioteca de Cuentos</h1>

        <p className="descripcion-cuentos">
          Explorá esta hermosa colección de cuentos llenos de aventuras, magia,
          animales y personajes inolvidables. Elegí una categoría y descubrí
          historias divertidas y educativas pensadas especialmente para los más pequeños.
        </p>

        {data.map((cat) => (
          <div key={cat.categoria} className="categoria-bloque">
            <h2 className="categoria-titulo">{cat.categoria}</h2>

            <div className="cuentos-grid">
              {cat.cuentos.map((cuento) => (
                <button
                  key={cuento.id}
                  className="cuento-card"
                  
                  onClick={() => setIdSeleccionado(cuento.id)}
                >
                  <img src={cuento.imagen} alt={cuento.titulo} className="cuento-img" /> 
                  <p className="cuento-nombre">{cuento.titulo}</p>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Footer />
    </>
  );
}