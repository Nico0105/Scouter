import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';
import '../App.css';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

export default function PlayerCard() {
  const gradientRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  
  const jugador = location.state?.jugador || null;
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  const Auth = async () => {
    const storedToken = localStorage.getItem("token");
  
    if (!storedToken) {
      navigate('/Login');
      return;
    }
  
    try {
      const res = await fetch("https://scouter-django-app.onrender.com/api/protected/", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${storedToken}`,
        },
      });
  
      if (!res.ok) {
        console.warn("Token inválido o expirado");
        navigate('/login');
        return;
      }
  
      const data = await res.json();
      console.log("✅ Sesión activa:", data);
  
    } catch (error) {
      console.error("Error al validar el token:", error);
      navigate('/login');
    }
  };

  // Obtener estadísticas del jugador desde la API
  const fetchPlayerStats = async () => { 
    if (!jugador?.id) return;

    try {
      setLoading(true);
      //el await sirve para esperar la respuesta de la funcion asincrona
      const res = await fetch(`https://scouter-django-app.onrender.com/buscador/player/${jugador.id}`);

      if (!res.ok) {
        throw new Error('Error al obtener estadísticas');
      }

      const data = await res.json();
      setStatistics(data.statistics || []);
    } catch (error) {
      console.error("Error al cargar estadísticas:", error);
      setStatistics([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Auth();
  }, []);

  useEffect(() => {
    fetchPlayerStats();
  }, [jugador]);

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

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!jugador) {
    return (
      <div ref={gradientRef} style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <p>No se encontró información del jugador</p>
          <button onClick={() => navigate('/buscador')} style={{ marginTop: '20px', padding: '10px 20px' }}>
            Volver al Buscador
          </button>
        </div>
      </div>
    );
  }

  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return 'N/D';
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }
    return edad;
  };

  // Calcular promedios de las estadísticas
  const calcularPromedios = () => {
    if (!statistics || statistics.length === 0) {
      return {
        carries: 0,
        clean_breaks: 0,
        meters_run: 0,
        offloads: 0,
        passes: 0,
        tackle_missed: 0,
        tackles: 0,
        try_assist: 0,
        turnovers_won: 0
      };
    }

    const totales = statistics.reduce((acc, stat) => ({
      carries: acc.carries + (stat.carries || 0),
      clean_breaks: acc.clean_breaks + (stat.clean_breaks || 0),
      meters_run: acc.meters_run + (stat.meters_run || 0),
      offloads: acc.offloads + (stat.offloads || 0),
      passes: acc.passes + (stat.passes || 0),
      tackle_missed: acc.tackle_missed + (stat.tackle_missed || 0),
      tackles: acc.tackles + (stat.tackles || 0),
      try_assist: acc.try_assist + (stat.try_assist || 0),
      turnovers_won: acc.turnovers_won + (stat.turnovers_won || 0)
    }), {
      carries: 0,
      clean_breaks: 0,
      meters_run: 0,
      offloads: 0,
      passes: 0,
      tackle_missed: 0,
      tackles: 0,
      try_assist: 0,
      turnovers_won: 0
    });

    const cantidad = statistics.length;
    
    return {
      carries: Math.round(totales.carries / cantidad),
      clean_breaks: Math.round(totales.clean_breaks / cantidad),
      meters_run: Math.round(totales.meters_run / cantidad),
      offloads: Math.round(totales.offloads / cantidad),
      passes: Math.round(totales.passes / cantidad),
      tackle_missed: Math.round(totales.tackle_missed / cantidad),
      tackles: Math.round(totales.tackles / cantidad),
      try_assist: Math.round(totales.try_assist / cantidad),
      turnovers_won: Math.round(totales.turnovers_won / cantidad)
    };
  };

 // Normalizar valores para el radar (escala 0-100)
const normalizarParaRadar = (promedios) => {
  // Máximos AJUSTADOS para que el gráfico se vea más lleno
  const maximos = {
    carries: 8,        
    meters_run: 60,   
    tackles: 15,       
    passes: 20,        
    offloads: 5,       
    turnovers_won: 3   
  };

  return {
    ataque: Math.min(100, (promedios.carries / maximos.carries) * 100),
    velocidad: Math.min(100, (promedios.meters_run / maximos.meters_run) * 100),
    defensa: Math.min(100, (promedios.tackles / maximos.tackles) * 100),
    pase: Math.min(100, (promedios.passes / maximos.passes) * 100),
    técnica: Math.min(100, (promedios.offloads / maximos.offloads) * 100),
    recuperación: Math.min(100, (promedios.turnovers_won / maximos.turnovers_won) * 100)
  };
};

  const promedios = calcularPromedios();
  const stats = normalizarParaRadar(promedios);

  const radarData = {
    labels: ['Ataque', 'Velocidad', 'Defensa', 'Pase', 'Técnica', 'Recuperación'],
    datasets: [
      {
        label: 'Estadísticas',
        data: [
          stats.ataque,
          stats.velocidad,
          stats.defensa,
          stats.pase,
          stats.técnica,
          stats.recuperación
        ],
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
        borderColor: 'rgba(139, 92, 246, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(139, 92, 246, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(139, 92, 246, 1)',
      },
    ],
  };

  const radarOptions = {
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: {
          display: false,
          stepSize: 20,
          color: 'rgba(255, 255, 255, 0.7)',
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        pointLabels: {
          color: 'rgba(255, 255, 255, 0.9)',
          font: {
            size: 14,
            weight: 'bold',
          },
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.56)',
        titleColor: '#000000ff',
        bodyColor: '#000000ff',
        bodyFont: { size: 14 },
        padding: 10,
      },
    },
    maintainAspectRatio: true,
  };

  return (
  <div className='buscador-container' ref={gradientRef}>
    {/* Navbar */}
    <nav className="buscador-navbar">
      <div className="buscador-nav-left">
        <a href="/" className="logo" style={{ textDecoration: 'none', color: 'white', cursor: 'pointer' }}>
          <img className="buscador-logo-icon" src="../public/logo.png" alt="logo" />
          <span className="buscador-logo-text font-semibold">Scouter</span>
        </a>
      </div>
      <div className="buscador-nav-right">
        <button onClick={() => navigate('/')} className="buscador-nav-link font-medium">Inicio</button>
        <button onClick={() => navigate('/buscador')} className="buscador-nav-link font-medium">Buscador</button>
        <button onClick={() => navigate('/dashboard')} className="buscador-nav-link font-medium">Dashboard</button>
        <button onClick={handleLogout} className="buscador-logout-btn font-medium">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          Salir
        </button>
      </div>
    </nav>

    {/* Loading Screen - Pantalla completa */}
    {loading ? (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 80px)',
        color: 'white',
        gap: '20px'
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          border: '4px solid rgba(139, 92, 246, 0.3)',
          borderTop: '4px solid rgba(139, 92, 246, 1)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ fontSize: '1.2rem', opacity: 0.8 }}>Cargando estadísticas del jugador...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    ) : (
      /* Contenido Principal */
      <div className="playercard-content-wrapper">
        <button 
          onClick={() => navigate('/buscador')}
          className="playercard-back-button"
        >
          <span>←</span> Volver al Buscador
        </button>

        <div className="playercard-grid">
          {/* Card de Información del Jugador */}
          <div className="playercard-info-card">
            <div className="playercard-header">
              <img src="public/playerImg.jpg" alt={jugador.name} className="playercard-avatar"/>
              <h1 className="playercard-name">{jugador.name}</h1>
              <p className="playercard-position">{jugador.type || 'Posición N/D'}</p>
              <p className="playercard-nationality">{jugador.nationality || 'País desconocido'}</p>
            </div>

            <div className="playercard-stats-grid">
              <div className="playercard-stat-box">
                <p className="playercard-stat-label">Edad</p>
                <p className="playercard-stat-value">{calcularEdad(jugador.dateOfBirth)}</p>
              </div>
              <div className="playercard-stat-box">
                <p className="playercard-stat-label">Altura</p>
                <p className="playercard-stat-value">{jugador.height ? `${jugador.height} cm` : 'N/D'}</p>
              </div>
              <div className="playercard-stat-box">
                <p className="playercard-stat-label">Peso</p>
                <p className="playercard-stat-value">{jugador.weight ? `${jugador.weight} kg` : 'N/D'}</p>
              </div>
              <div className="playercard-stat-box">
                <p className="playercard-stat-label">Dorsal</p>
                <p className="playercard-stat-value">{jugador.jerseyNumber || 'N/D'}</p>
              </div>
            </div>

            {/* Estadísticas Promedio */}
            <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '12px', color: 'rgba(255,255,255,0.9)' }}>Promedios por Partido</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '14px' }}>
                <div><span style={{ color: 'rgba(255,255,255,0.6)' }}>Carries:</span> <strong>{promedios.carries}</strong></div>
                <div><span style={{ color: 'rgba(255,255,255,0.6)' }}>Metros:</span> <strong>{promedios.meters_run}</strong></div>
                <div><span style={{ color: 'rgba(255,255,255,0.6)' }}>Tackles:</span> <strong>{promedios.tackles}</strong></div>
                <div><span style={{ color: 'rgba(255,255,255,0.6)' }}>Pases:</span> <strong>{promedios.passes}</strong></div>
                <div><span style={{ color: 'rgba(255,255,255,0.6)' }}>Offloads:</span> <strong>{promedios.offloads}</strong></div>
                <div><span style={{ color: 'rgba(255,255,255,0.6)' }}>Turnovers:</span> <strong>{promedios.turnovers_won}</strong></div>
              </div>
            </div>
          </div>

          {/* Card de Gráfico Radar */}
          <div className="playercard-radar-card">
            <h2 className="playercard-radar-title">Perfil del Jugador</h2>
            <div className="playercard-radar-container">
              <Radar data={radarData} options={radarOptions} />
            </div>
            
            <div className="playercard-stats-list">
              {Object.entries(stats).map(([key, value]) => (
                <div key={key} className="playercard-stat-item">
                  <span className="playercard-stat-key">{key}:</span>
                  <span className="playercard-stat-number">{Math.round(value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
);
}