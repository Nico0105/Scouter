import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useNavigate } from "react-router-dom";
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

export default function ComparadorJugadores() {
  const gradientRef = useRef(null);
  const navigate = useNavigate();

  // Estados para datos de API
  const [datos, setDatos] = useState([]);
  const [clubes1, setClubes1] = useState([]);
  const [clubes2, setClubes2] = useState([]);
  const [jugadores1, setJugadores1] = useState([]);
  const [jugadores2, setJugadores2] = useState([]);
  const [statistics1, setStatistics1] = useState(null);
  const [statistics2, setStatistics2] = useState(null);
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
    Auth();
  }, []);

  // Fetch estadísticas del jugador 1
  const fetchPlayerStats1 = async () => { 
    if (!filters1.jugador?.id) return;

    try {
      setLoading(true);
      const res = await fetch(`https://scouter-django-app.onrender.com/buscador/player/${filters1.jugador.id}`);

      if (!res.ok) {
        throw new Error('Error al obtener estadísticas');
      }

      const data = await res.json();
      setStatistics1(data.statistics || []);
    } catch (error) {
      console.error("Error al cargar estadísticas del jugador 1:", error);
      setStatistics1([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch estadísticas del jugador 2
  const fetchPlayerStats2 = async () => { 
    if (!filters2.jugador?.id) return;

    try {
      setLoading(true);
      const res = await fetch(`https://scouter-django-app.onrender.com/buscador/player/${filters2.jugador.id}`);

      if (!res.ok) {
        throw new Error('Error al obtener estadísticas');
      }

      const data = await res.json();
      setStatistics2(data.statistics || []);
    } catch (error) {
      console.error("Error al cargar estadísticas del jugador 2:", error);
      setStatistics2([]);
    } finally {
      setLoading(false);
    }
  };

  // Estados de filtros para jugador 1
  const [filters1, setFilters1] = useState({
    liga: 'todas',
    club: 'todas',
    jugador: null
  });

  // Estados de filtros para jugador 2
  const [filters2, setFilters2] = useState({
    liga: 'todas',
    club: 'todas',
    jugador: null
  });

  useEffect(() => {
    fetchPlayerStats1();
  }, [filters1.jugador]);

  useEffect(() => {
    fetchPlayerStats2();
  }, [filters2.jugador]);

  // Animación del gradiente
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

  // Fetch ligas
  useEffect(() => {
    fetch("https://scouter-django-app.onrender.com/buscador")
      .then((res) => res.json())
      .then((data) => setDatos(data))
      .catch((err) => console.error("Error al obtener ligas:", err));
  }, []);

  // Fetch clubes para jugador 1
  useEffect(() => {
    if (filters1.liga === 'todas') {
      setClubes1([]);
      return;
    }
    const ligaSelecta = encodeURIComponent(filters1.liga);
    fetch(`https://scouter-django-app.onrender.com/buscador/${ligaSelecta}`)
      .then((res) => res.json())
      .then((data) => setClubes1(data))
      .catch((err) => console.error("Error al obtener clubes:", err));
  }, [filters1.liga]);

  // Fetch clubes para jugador 2
  useEffect(() => {
    if (filters2.liga === 'todas') {
      setClubes2([]);
      return;
    }
    const ligaSelecta = encodeURIComponent(filters2.liga);
    fetch(`https://scouter-django-app.onrender.com/buscador/${ligaSelecta}`)
      .then((res) => res.json())
      .then((data) => setClubes2(data))
      .catch((err) => console.error("Error al obtener clubes:", err));
  }, [filters2.liga]);

  // Fetch jugadores para jugador 1
  useEffect(() => {
    if (filters1.club === 'todas') {
      setJugadores1([]);
      return;
    }
    const clubSelecto = encodeURIComponent(filters1.club);
    fetch(`https://scouter-django-app.onrender.com/buscador/${clubSelecto}/player`)
      .then((res) => res.json())
      .then((data) => setJugadores1(data))
      .catch((err) => console.error("Error al obtener jugadores:", err));
  }, [filters1.club]);

  // Fetch jugadores para jugador 2
  useEffect(() => {
    if (filters2.club === 'todas') {
      setJugadores2([]);
      return;
    }
    const clubSelecto = encodeURIComponent(filters2.club);
    fetch(`https://scouter-django-app.onrender.com/buscador/${clubSelecto}/player`)
      .then((res) => res.json())
      .then((data) => setJugadores2(data))
      .catch((err) => console.error("Error al obtener jugadores:", err));
  }, [filters2.club]);

  // Procesar datos
  const competitionsJSON = useMemo(() => {
    if (!datos?.competitions) return [];
    return datos.competitions.map((competition) => ({
      id: competition.id,
      name: competition.name,
    }));
  }, [datos]);

  const clubesJSON1 = useMemo(() => {
    if (!clubes1?.season_competitors) return [];
    return clubes1.season_competitors.map((club) => ({
      id: club.id,
      name: club.name,
    }));
  }, [clubes1]);

  const clubesJSON2 = useMemo(() => {
    if (!clubes2?.season_competitors) return [];
    return clubes2.season_competitors.map((club) => ({
      id: club.id,
      name: club.name,
    }));
  }, [clubes2]);

  const jugadoresJSON1 = useMemo(() => {
    if (!jugadores1?.players) return [];
    return jugadores1.players.map((player) => ({
      id: player.id,
      name: player.name,
      type: player.type || null,
      nationality: player.nationality || null,
      dateOfBirth: player.date_of_birth || null,
      height: player.height || null,
      weight: player.weight || null,
      jerseyNumber: player.jersey_number || null,
    }));
  }, [jugadores1]);

  const jugadoresJSON2 = useMemo(() => {
    if (!jugadores2?.players) return [];
    return jugadores2.players.map((player) => ({
      id: player.id,
      name: player.name,
      type: player.type || null,
      nationality: player.nationality || null,
      dateOfBirth: player.date_of_birth || null,
      height: player.height || null,
      weight: player.weight || null,
      jerseyNumber: player.jersey_number || null,
    }));
  }, [jugadores2]);

  // Handlers
  const handleFilterChange1 = (e) => {
    const { name, value } = e.target;
    setFilters1({ ...filters1, [name]: value });
    if (name === 'liga') {
      setFilters1({ liga: value, club: 'todas', jugador: null });
    }
    if (name === 'club') {
      setFilters1({ ...filters1, club: value, jugador: null });
    }
  };

  const handleFilterChange2 = (e) => {
    const { name, value } = e.target;
    setFilters2({ ...filters2, [name]: value });
    if (name === 'liga') {
      setFilters2({ liga: value, club: 'todas', jugador: null });
    }
    if (name === 'club') {
      setFilters2({ ...filters2, club: value, jugador: null });
    }
  };

  const handlePlayerSelect1 = (e) => {
    const jugadorId = e.target.value;
    const jugador = jugadoresJSON1.find(j => j.id === jugadorId);
    setFilters1({ ...filters1, jugador });
  };

  const handlePlayerSelect2 = (e) => {
    const jugadorId = e.target.value;
    const jugador = jugadoresJSON2.find(j => j.id === jugadorId);
    setFilters2({ ...filters2, jugador });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const limpiarComparacion = () => {
    setFilters1({ liga: 'todas', club: 'todas', jugador: null });
    setFilters2({ liga: 'todas', club: 'todas', jugador: null });
    setStatistics1(null);
    setStatistics2(null);
  };

  // Calcular promedios de las estadísticas
  const calcularPromedios = (statistics) => {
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
    // Máximos REDUCIDOS para inflar el gráfico
    const maximos = {
      carries: 5,        
      meters_run: 40,   
      tackles: 10,       
      passes: 12,        
      offloads: 3,       
      turnovers_won: 2   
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

  // Calcular edad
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

  // Generar stats con datos reales
  const promedios1 = calcularPromedios(statistics1);
  const promedios2 = calcularPromedios(statistics2);
  const stats1 = normalizarParaRadar(promedios1);
  const stats2 = normalizarParaRadar(promedios2);

  // Configuración del gráfico radar
  const radarData = {
    labels: ['Ataque', 'Velocidad', 'Defensa', 'Pase', 'Técnica', 'Recuperación'],
    datasets: [
      filters1.jugador && stats1 && {
        label: filters1.jugador.name,
        data: [
          stats1.ataque,
          stats1.velocidad,
          stats1.defensa,
          stats1.pase,
          stats1.técnica,
          stats1.recuperación
        ],
        backgroundColor: 'rgba(255, 0, 110, 0.2)',
        borderColor: 'rgba(255, 0, 110, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(255, 0, 110, 1)',
        pointBorderColor: '#fff',
      },
      filters2.jugador && stats2 && {
        label: filters2.jugador.name,
        data: [
          stats2.ataque,
          stats2.velocidad,
          stats2.defensa,
          stats2.pase,
          stats2.técnica,
          stats2.recuperación
        ],
        backgroundColor: 'rgba(37, 117, 252, 0.2)',
        borderColor: 'rgba(37, 117, 252, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(37, 117, 252, 1)',
        pointBorderColor: '#fff',
      }
    ].filter(Boolean),
  };

  const radarOptions = {
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: {
          display: false,
          stepSize: 20,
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
      legend: { 
        display: true,
        labels: {
          color: 'white',
          font: {
            size: 14
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        bodyFont: { size: 14 },
        padding: 10,
      },
    },
    maintainAspectRatio: true,
  };

  return (
    <div className='comparador-container' ref={gradientRef}>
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

      {/* Contenido Principal */}
      <div className="comparador-content">
        <div className="comparador-header">
          <h1 className="comparador-title font-semibold">Comparador de Jugadores</h1>
          <p className="comparador-subtitle font-normal">Selecciona dos jugadores para comparar sus estadísticas</p>
        </div>

        {/* Selectores de Jugadores */}
        <div className="comparador-selectores">
          {/* Selector Jugador 1 */}
          <div className="comparador-selector-card">
            <h3 className="comparador-selector-title font-medium">Jugador 1</h3>
            
            <div className="comparador-filter-group">
              <label className="comparador-label font-medium">Liga</label>
              <select
                name="liga"
                value={filters1.liga}
                onChange={handleFilterChange1}
                className="comparador-select font-normal"
              >
                <option value="todas">Seleccione una liga</option>
                {competitionsJSON.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.name}
                  </option>
                ))}
              </select>
            </div>

            {filters1.liga !== 'todas' && (
              <div className="comparador-filter-group">
                <label className="comparador-label font-medium">Club</label>
                <select
                  name="club"
                  value={filters1.club}
                  onChange={handleFilterChange1}
                  className="comparador-select font-normal"
                >
                  <option value="todas">Seleccione un club</option>
                  {clubesJSON1.map((club) => (
                    <option key={club.id} value={club.id}>
                      {club.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {filters1.club !== 'todas' && jugadoresJSON1.length > 0 && (
              <div className="comparador-filter-group">
                <label className="comparador-label font-medium">Jugador</label>
                <select
                  onChange={handlePlayerSelect1}
                  className="comparador-select font-normal"
                  value={filters1.jugador?.id || ''}
                >
                  <option value="">Seleccione un jugador</option>
                  {jugadoresJSON1.map((jugador) => (
                    <option key={jugador.id} value={jugador.id}>
                      {jugador.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {filters1.jugador && (
              <div className="comparador-jugador-preview">
                <img src="public/playerImg.jpg" alt={filters1.jugador.name} className="comparador-preview-img" />
                <h4 className="comparador-preview-name font-semibold">{filters1.jugador.name}</h4>
                <p className="comparador-preview-info font-normal">{filters1.jugador.type || 'N/D'}</p>
                <p className="comparador-preview-info font-normal">{filters1.jugador.nationality || 'N/D'}</p>
              </div>
            )}
          </div>

          {/* VS Badge */}
          <div className="comparador-vs-badge">
            <span className="font-bold">VS</span>
          </div>

          {/* Selector Jugador 2 */}
          <div className="comparador-selector-card">
            <h3 className="comparador-selector-title font-medium">Jugador 2</h3>
            
            <div className="comparador-filter-group">
              <label className="comparador-label font-medium">Liga</label>
              <select
                name="liga"
                value={filters2.liga}
                onChange={handleFilterChange2}
                className="comparador-select font-normal"
              >
                <option value="todas">Seleccione una liga</option>
                {competitionsJSON.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.name}
                  </option>
                ))}
              </select>
            </div>

            {filters2.liga !== 'todas' && (
              <div className="comparador-filter-group">
                <label className="comparador-label font-medium">Club</label>
                <select
                  name="club"
                  value={filters2.club}
                  onChange={handleFilterChange2}
                  className="comparador-select font-normal"
                >
                  <option value="todas">Seleccione un club</option>
                  {clubesJSON2.map((club) => (
                    <option key={club.id} value={club.id}>
                      {club.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {filters2.club !== 'todas' && jugadoresJSON2.length > 0 && (
              <div className="comparador-filter-group">
                <label className="comparador-label font-medium">Jugador</label>
                <select
                  onChange={handlePlayerSelect2}
                  className="comparador-select font-normal"
                  value={filters2.jugador?.id || ''}
                >
                  <option value="">Seleccione un jugador</option>
                  {jugadoresJSON2.map((jugador) => (
                    <option key={jugador.id} value={jugador.id}>
                      {jugador.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {filters2.jugador && (
              <div className="comparador-jugador-preview">
                <img src="public/playerImg.jpg" alt={filters2.jugador.name} className="comparador-preview-img" />
                <h4 className="comparador-preview-name font-semibold">{filters2.jugador.name}</h4>
                <p className="comparador-preview-info font-normal">{filters2.jugador.type || 'N/D'}</p>
                <p className="comparador-preview-info font-normal">{filters2.jugador.nationality || 'N/D'}</p>
              </div>
            )}
          </div>
        </div>

        {/* Botón Limpiar */}
        <div className="comparador-actions">
          <button onClick={limpiarComparacion} className="comparador-clear-btn font-semibold">
            Limpiar Comparación
          </button>
        </div>

        {/* Área de Comparación */}
        {loading ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '400px',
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
            <p style={{ fontSize: '1.2rem', opacity: 0.8 }}>Cargando estadísticas...</p>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : filters1.jugador && filters2.jugador ? (
          <div className="comparador-results">
            {/* Gráfico Radar */}
            <div className="comparador-radar-section">
              <h2 className="comparador-section-title font-semibold">Comparación de Estadísticas</h2>
              <div className="comparador-radar-wrapper">
                <Radar data={radarData} options={radarOptions} />
              </div>
            </div>

            {/* Tabla Comparativa */}
            <div className="comparador-table-section">
              <h2 className="comparador-section-title font-semibold">Datos Físicos</h2>
              <table className="comparador-table">
                <thead>
                  <tr>
                    <th className="font-medium">Atributo</th>
                    <th className="font-medium" style={{color: 'rgba(255, 0, 110, 1)'}}>{filters1.jugador.name}</th>
                    <th className="font-medium" style={{color: 'rgba(37, 117, 252, 1)'}}>{filters2.jugador.name}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-normal">Edad</td>
                    <td className="font-normal">{calcularEdad(filters1.jugador.dateOfBirth)}</td>
                    <td className="font-normal">{calcularEdad(filters2.jugador.dateOfBirth)}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Altura</td>
                    <td className="font-normal">{filters1.jugador.height ? `${filters1.jugador.height} cm` : 'N/D'}</td>
                    <td className="font-normal">{filters2.jugador.height ? `${filters2.jugador.height} cm` : 'N/D'}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Peso</td>
                    <td className="font-normal">{filters1.jugador.weight ? `${filters1.jugador.weight} kg` : 'N/D'}</td>
                    <td className="font-normal">{filters2.jugador.weight ? `${filters2.jugador.weight} kg` : 'N/D'}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Dorsal</td>
                    <td className="font-normal">{filters1.jugador.jerseyNumber || 'N/D'}</td>
                    <td className="font-normal">{filters2.jugador.jerseyNumber || 'N/D'}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Posición</td>
                    <td className="font-normal">{filters1.jugador.type || 'N/D'}</td>
                    <td className="font-normal">{filters2.jugador.type || 'N/D'}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Nacionalidad</td>
                    <td className="font-normal">{filters1.jugador.nationality || 'N/D'}</td>
                    <td className="font-normal">{filters2.jugador.nationality || 'N/D'}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Stats Detalladas */}
            <div className="comparador-stats-section">
              <h2 className="comparador-section-title font-semibold">Estadísticas Detalladas (Promedios por Partido)</h2>
              <table className="comparador-table">
                <thead>
                  <tr>
                    <th className="font-medium">Estadística</th>
                    <th className="font-medium" style={{color: 'rgba(255, 0, 110, 1)'}}>{filters1.jugador.name}</th>
                    <th className="font-medium" style={{color: 'rgba(37, 117, 252, 1)'}}>{filters2.jugador.name}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-normal">Carries</td>
                    <td className="font-normal">{promedios1.carries}</td>
                    <td className="font-normal">{promedios2.carries}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Metros Corridos</td>
                    <td className="font-normal">{promedios1.meters_run}</td>
                    <td className="font-normal">{promedios2.meters_run}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Tackles</td>
                    <td className="font-normal">{promedios1.tackles}</td>
                    <td className="font-normal">{promedios2.tackles}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Pases</td>
                    <td className="font-normal">{promedios1.passes}</td>
                    <td className="font-normal">{promedios2.passes}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Offloads</td>
                    <td className="font-normal">{promedios1.offloads}</td>
                    <td className="font-normal">{promedios2.offloads}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Turnovers Ganados</td>
                    <td className="font-normal">{promedios1.turnovers_won}</td>
                    <td className="font-normal">{promedios2.turnovers_won}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Clean Breaks</td>
                    <td className="font-normal">{promedios1.clean_breaks}</td>
                    <td className="font-normal">{promedios2.clean_breaks}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Asistencias de Try</td>
                    <td className="font-normal">{promedios1.try_assist}</td>
                    <td className="font-normal">{promedios2.try_assist}</td>
                  </tr>
                  <tr>
                    <td className="font-normal">Tackles Perdidos</td>
                    <td className="font-normal">{promedios1.tackle_missed}</td>
                    <td className="font-normal">{promedios2.tackle_missed}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {(!filters1.jugador || !filters2.jugador) && !loading && (
          <div className="comparador-empty-state">
            <p className="comparador-empty-text font-normal">
              Selecciona dos jugadores para ver la comparación
            </p>
          </div>
        )}
      </div>
    </div>
  );
}