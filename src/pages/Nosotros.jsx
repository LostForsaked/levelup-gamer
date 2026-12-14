import React from 'react';

function Nosotros() {
  return (
    <main className="nosotros-main my-5">
      <section className="nosotros-intro container mb-5">
        <h1 className="fw-bold mb-4">¿Quiénes somos?</h1>
        <p className="text-secondary lh-lg">
          <strong>Level Up Gamer</strong> nace a partir de un grupo de jovenes que buscaban acabar con las malas experiencias a la hora de comprar productos gaming.
        </p>
      </section>

      <section className="nosotros-mision container mb-5">
        <h2 className="fw-bold mb-3">Nuestra misión</h2>
        <p className="text-secondary lh-lg">
          Al ser consumidores también de estos productos quisimos crear un sitio donde nuestros clientes sean atendidos como nos gustaría ser atendidos a nosostros.
        </p>
      </section>

      <section className="nosotros-desarrolladores container text-center mb-5">
        <h2 className="fw-bold mb-4">Equipo de desarrollo</h2>
        <div className="row g-4 justify-content-center dev-cards">
          <div className="col-md-4">
            <article className="dev-card p-4 border rounded-4 shadow-sm bg-light h-100">
              <img src="/img/Natanael.png" alt="Foto Natanael" width="100" className="rounded-circle mb-3 object-fit-cover" style={{ height: '100px' }} />
              <h3 className="h5 fw-bold text-dark">Natanael Figueroa</h3>
              <p className="text-muted small mb-0">Estudiante DUOC UC - Ingeniería en informática</p>
            </article>
          </div>
          <div className="col-md-4">
            <article className="dev-card p-4 border rounded-4 shadow-sm bg-light h-100">
              <img src="/img/Ruben.jpeg" alt="Foto Ruben" width="100" className="rounded-circle mb-3 object-fit-cover" style={{ height: '100px' }} />
              <h3 className="h5 fw-bold text-dark">Rubén Arteaga</h3>
              <p className="text-muted small mb-0">Estudiante DUOC UC - Ingeniería en informática</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Nosotros;