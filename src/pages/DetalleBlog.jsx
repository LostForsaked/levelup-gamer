import React from 'react';
import { Link, useParams } from 'react-router-dom';

const datosBlogs = {
  1: {
    categoria: 'Videojuegos',
    badgeClass: 'bg-primary-subtle text-primary',
    titulo: 'The Game Awards 2026: anuncios que marcaron la noche',
    imagen: '/img/the-game-awards-2026.jpg',
    resumen: 'Lady Gaga en The Witcher 4, el regreso de BioShock y nuevas entregas de grandes sagas fueron parte de una gala cargada de sorpresas.',
    contenido: (
      <>
        The Game Awards 2026 volvió a convertirse en uno de los escenarios más importantes de la industria de los videojuegos. La ceremonia no solo reconoció a los títulos destacados del año, también aprovechó cada pausa para presentar proyectos nuevos, avances y fechas de lanzamiento. <br /><br />
        Uno de los anuncios que más llamó la atención fue la participación de Lady Gaga en The Witcher 4. La cantante interpretará a Aurelia Vanderhoff, un personaje que tendrá un papel importante en la historia. El juego mostró además nuevas imágenes de Ciri y apunta a llegar en 2028. <br /><br />
        Otra sorpresa fue el regreso de BioShock. Se presentó BioShock: Memento Mori, la cuarta entrega de la saga, junto con un remake del primer juego, que volverá a llevar a los jugadores a la ciudad submarina de Rapture con una presentación renovada. <br /><br />
        FromSoftware también tuvo novedades con Armored Core: Prisoner's Vigil, una nueva entrega de su serie de combates entre enormes máquinas. Por su parte, NetherRealm confirmó Injustice 3, que traerá de vuelta los enfrentamientos entre personajes del universo DC. <br /><br />
        La noche dejó muchos otros anuncios, como una nueva entrega de Ace Attorney, el regreso de Stage Tour y varios proyectos relacionados con franquicias conocidas. En definitiva, The Game Awards 2026 fue una muestra de cuánto sigue expandiéndose el mundo de los videojuegos y de las expectativas que vienen para los próximos años. <br /><br />
        <strong>Fuente:</strong>{' '}
        <a href="https://www.latercera.com/tecnologia/noticia/the-game-awards-2026-lady-gaga-bioshock-y-10-anuncios-clave/" target="_blank" rel="noreferrer">La Tercera: The Game Awards 2026, Lady Gaga, BioShock y 10 anuncios clave</a>.
      </>
    ),
    mostrarBotonProductos: false,
  },
  2: {
    categoria: 'Industria',
    badgeClass: 'bg-primary-subtle text-primary',
    titulo: 'GTA 6 habría vendido 60 millones de copias en pocas semanas',
    imagen: '/img/gta-6.jpg',
    resumen: 'Una estimación de Alinea Analytics sitúa al nuevo juego de Rockstar cerca de entrar al top 10 de los títulos más vendidos de la historia.',
    contenido: (
      <>
        Grand Theft Auto VI habría alcanzado una cifra impresionante en sus primeras semanas: alrededor de 60 millones de copias vendidas en todo el mundo. La estimación fue publicada por la firma de análisis de mercado Alinea Analytics y considera el desempeño del juego desde su lanzamiento, el 19 de noviembre de 2026. <br /><br />
        La comparación con GTA V ayuda a dimensionar el dato. Según la estimación, la quinta entrega necesitó más de dos años para llegar a los 60 millones de unidades, mientras que GTA 6 habría alcanzado ese nivel en apenas 21 días. <br /><br />
        De confirmarse, el resultado dejaría al nuevo título de Rockstar muy cerca de entrar al grupo de los diez videojuegos más vendidos de la historia. La referencia para alcanzar ese puesto estaría en torno a los 65 millones de copias, cifra que comparten The Witcher 3: Wild Hunt y The Elder Scrolls V: Skyrim. <br /><br />
        Sin embargo, hay que tener presente que los 60 millones no corresponden a una cifra oficial de Rockstar ni de su empresa matriz, Take-Two. Se trata de una estimación externa basada en datos de mercado. La última cifra oficial mencionada por Rockstar era de 32,5 millones de unidades. <br /><br />
        El panorama podría seguir cambiando con el tiempo, especialmente cuando se conozcan nuevos resultados oficiales y se amplíe la disponibilidad del juego. Por ahora, la estimación muestra el enorme interés que ha generado GTA 6, aunque todavía habrá que esperar para conocer sus ventas definitivas. <br /><br />
        <strong>Fuente:</strong>{' '}
        <a href="https://vandal.elespanol.com/noticia/2026345057/gta-6-habria-vendido-60-millones-de-copias-y-acariciaria-el-top-10-de-los-juegos-mas-vendidos-de-la-historia/" target="_blank" rel="noreferrer">Vandal: GTA 6 habría vendido 60 millones de copias</a>.
      </>
    ),
    mostrarBotonProductos: false,
  },
};

function DetalleBlog() {
  const { id } = useParams();
  const blog = datosBlogs[id];

  if (!blog) {
    return (
      <div className="container my-5 text-center">
        <h2>Artículo no encontrado</h2>
        <Link to="/blogs" className="btn btn-dark mt-3">Volver a Blogs</Link>
      </div>
    );
  }

  return (
    <main className="container detalle-blog-main my-5">
      <article className="detalle-blog-content">
        <span className={`badge ${blog.badgeClass} mb-2 fw-semibold px-3 py-2 rounded-pill`}>
          {blog.categoria}
        </span>
        <h1 className="fw-bold text-dark mb-3">{blog.titulo}</h1>

        <img src={blog.imagen} alt={blog.titulo} className="img-fluid rounded-4 mb-4 blog-detalle-img" />

        <p className="text-primary fs-5">
          <strong>{blog.resumen}</strong>
        </p>

        <p className="text-secondary leading-relaxed mb-4">
          {blog.contenido}
        </p>

        <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2">
          <Link to="/blogs" className="btn btn-outline-dark rounded-pill px-4">
            <i className="bi bi-arrow-left me-2"></i>Volver a Blogs
          </Link>
        </div>
      </article>
    </main>
  );
}

export default DetalleBlog;
