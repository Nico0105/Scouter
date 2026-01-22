import React, { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, Link } from "react-router-dom";
import '../App.css';

export default function home() {
  const gradientRef = useRef(null);
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  const handleLoginClick = () => {
  navigate("/login");
  };

  const handleLogoutClick = () => {
    localStorage.removeItem('token'); // Eliminar el token
    setIsAuthenticated(false); // Actualizar el estado
    navigate("/"); // Opcional: redirigir al home
  };

  
  useEffect(() => {
    let angle = 0;
    const animateGradient = () => {
      angle = (angle + 0.5) % 360;
      if (gradientRef.current) {
        gradientRef.current.style.background = `
          linear-gradient(${angle}deg, 
            rgba(20, 0, 80, 1) 0%,
            rgba(11, 1, 33, 1) 25%,
            rgba(11, 1, 33, 1) 50%,
            rgba(33, 7, 90, 1) 75%,
            rgba(33, 7, 90, 1) 100%
          )
        `;
      }
      requestAnimationFrame(animateGradient);
    };
    animateGradient();
  }, []);

  return (
    <div className="container" ref={gradientRef}>
      <header className="header">
        <div className="logo">
          <img className = "logo-icon" src="../public/Logo.png" alt="logo" />
          <span  className="logo-text">Scouter</span>
        </div>
        <nav className="nav">
          <a href="#Home" className="nav-link">Home</a>
          <a href="#Hacemos" className="nav-link">Que hacemos</a>
          <a href="#Alcance" className="nav-link">Alcance</a>
          {isAuthenticated && (
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
          )}
        </nav>
         {/* Mostrar Logout si está logeado, Sign In si no */}
        {isAuthenticated ? (
          <button onClick={handleLogoutClick} className="sign-in-btn">Logout</button>
        ) : (
          <button onClick={handleLoginClick} className="sign-in-btn">Sign In</button>
        )}
          
      </header>

      <section id='Home' className="hero">
        <h1 className="hero-title font-medium">
          El talento deja huella.<br />
          Nosotros lo seguimos.
        </h1>
        <p className="hero-subtitle font-normal">
          Descubrí, rastreá y proyectá. La plataforma donde todos los datos, 
          toda sobre tu jugador preferido, están al alcance de un clic.
        </p>
       <button onClick={isAuthenticated ? () => navigate("/dashboard") : handleLoginClick} className="cta-button font-normal">
          {isAuthenticated ? "Ir al Dashboard →" : "Empezar ya →"}
        </button>

        <div className="white-card">
            <img className= "white-card-img" src="../public/playerStats.png" alt="Dashboard" />
        </div>
      </section>

      <section id='Hacemos' className="info-section">
        <h2 className="section-title font-medium">
          Potencia tu mirada<br />
          con información
        </h2>
        <p className="section-subtitle font-normal">
          Métricas, seguimiento y comparación de contextualizadas<br />
          en un entorno adaptable
        </p>

        <div className="cards-grid">
          <div className="card">
            <div className="card-icon">📊</div>
            <h3 className="card-title font-medium">Análisis inteligente</h3>
            <p className="card-text font-normal">
              Accede a estadísticas avanzadas y métricas detalladas 
              de rendimiento en tiempo real para tomar decisiones informadas.
            </p>
            <a href="#" className="card-link font-medium">View dashboard</a>
          </div>

          <div className="card">
            <div className="card-icon">📈</div>
            <h3 className="card-title font-medium">Seguimiento de evolución</h3>
            <p className="card-text font-normal">
              Monitorea el progreso y desarrollo de jugadores con 
              análisis histórico completo.
            </p>
            <a href="#" className="card-link font-medium">View rating</a>
          </div>

          <div className="card-wide">
            <div>
              <div className="card-icon">🔄</div>
              <h3 className="card-title font-medium">Haz Comparaciones</h3>
              <p className="card-text font-normal">
                Compara jugadores lado a lado con métricas detalladas 
                para hacer los mejores fichajes.
              </p>
              <a href="#" className="card-link font-medium">View colab panel</a>
            </div>
            <div className="card-image">
            <img className= "card-image" src="../public/ScouterDash.png" alt="Dashboard" />

            </div>
          </div>
        </div>
      </section>

      <section id='Alcance' className="stats-section">
        <h2 className="stats-title font-medium">
          Ellos ya confían en<br />
          nosotros
        </h2>
        <p className="stats-subtitle font-normal">
          La información más actualizada de la web is<br />
          disponible acá
        </p>

        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-number">+1000</div>
            <div className="stat-label">Jugadores</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">+500</div>
            <div className="stat-label">Clubes</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">+100</div>
            <div className="stat-label">Ligas</div>
          </div>
        </div>

        <div className="logos-grid">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="logo-row">
              {['MarcaUAR.svg', 'Championship.png', 'RugbyWorld.svg', 'UrbaLogo.png'].map((image, i) => (
                <div key={i} className="logo-item">
                  <img 
                  src={`../public/${image}`} 
                  alt={`logo ${i + 1}`} 
                  className="logo-image" 
                  />

                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-column">
            <h4 className="footer-title">Contact</h4>
            <p className="footer-text">hola.scouter.web@outlook.com</p>
            <p className="footer-text">Trabajamos con horarios flexibles</p>
          </div>
          <div className="footer-column">
            <h4 className="footer-title">Address</h4>
            <p className="footer-text">Buenos Aires, Argentina</p>
          </div>
          <div className="footer-column">
            <h4 className="footer-title">Social</h4>
            <p className="footer-text">Instagram</p>
            <p className="footer-text">TikTok</p>
          </div>
        </div>
      </footer>
    </div>
  );
}