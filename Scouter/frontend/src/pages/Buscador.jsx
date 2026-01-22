import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useNavigate } from "react-router-dom";
import '../App.css';

export default function Buscador() {
  const gradientRef = useRef(null);
  const navigate = useNavigate();

  const [datos, setDatos] = useState([]); 
  const [clubes, setClubes] = useState([]); 
  const [jugadores, setJugadores] = useState([]); 
  const [searchTerm, setSearchTerm] = useState('');
  const [favoritos, setFavoritos] = useState([]);
  const [filters, setFilters] = useState({
    liga: 'todas',
    club: 'todas',
    pais: 'todos',
    posicion: 'todas',
    edadMin: '',
    edadMax: ''
  });
  

  const Auth = async () => {
    // Obtener el token desde localStorage
    const storedToken = localStorage.getItem("token");
  
    // Si no hay token, redirigir al login
    if (!storedToken) {
      navigate('/Login');
      return;
    }
  
    try {
      // Validar el token en el backend
      const res = await fetch("https://scouter-django-app.onrender.com/api/protected/", {
        method: "GET", // 👈 Tu endpoint usa GET, no POST
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${storedToken}`,
        },
      });
  
      // Si el token no es válido, redirigir al login
      if (!res.ok) {
        console.warn("Token inválido o expirado");
        navigate('/login');
        return;
      }
  
      const data = await res.json();
      console.log("✅ Sesión activa:", data);
      // Si querés, podés hacer algo con los datos del usuario:
      // setUser(data.user_data);
  
    } catch (error) {
      console.error("Error al validar el token:", error);
      navigate('/login');
    }
  };
  // Ejecutar la verificación al montar el componente
  useEffect(() => {
    Auth();
  }, []);

 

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

  useEffect(() => {
    fetch("https://scouter-django-app.onrender.com/buscador")
      .then((res) => res.json())
      .then((data) => setDatos(data))
      .catch((err) => console.error("Error al obtener ligas:", err));
  }, []);

  useEffect(() => {
    if (filters.liga === 'todas') {
      setClubes([]);
      return;
    }

    const ligaSelecta = encodeURIComponent(filters.liga);

    fetch(`https://scouter-django-app.onrender.com/buscador/${ligaSelecta}`)
      .then((res) => res.json())
      .then((data) => setClubes(data))
      .catch((err) => console.error("Error al obtener clubes:", err));
  }, [filters.liga]);

  useEffect(() => {
    if (filters.club === 'todas') {
      setJugadores([]);
      return;
    }

    const clubSelecto = encodeURIComponent(filters.club);

    fetch(`https://scouter-django-app.onrender.com/buscador/${clubSelecto}/player`)
      .then((res) => res.json())
      .then((data) => setJugadores(data))
      .catch((err) => console.error("Error al obtener jugadores:", err));
  }, [filters.club]); 

  const competitionsJSON = useMemo(() => {
    if (!datos?.competitions) return [];
    return datos.competitions.map((competition) => ({
      id: competition.id,
      name: competition.name,
    }));
  }, [datos]);

  const clubesJSON = useMemo(() => {
    if (!clubes?.season_competitors) return [];
    return clubes.season_competitors.map((club) => ({
      id: club.id,
      name: club.name,
      shortName: club.short_name,
      abbreviation: club.abbreviation,
    }));
  }, [clubes]);

  const jugadoresJSON = useMemo(() => {
    if (!jugadores?.players) return [];
    return jugadores.players.map((player) => ({
      id: player.id,
      name: player.name,
      type: player.type || null,
      nationality: player.nationality || null,
      countryCode: player.country_code || null,
      dateOfBirth: player.date_of_birth || null,
      height: player.height || null,
      weight: player.weight || null,
      jerseyNumber: player.jersey_number || null,
    }));
  }, [jugadores]);

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const limpiarFiltros = () => {
    setFilters({
      liga: 'todas',
      club: 'todas',
      pais: 'todos',
      posicion: 'todas',
      edadMin: '',
      edadMax: '',
    });
    setSearchTerm('');
    setJugadores([]);
  };

  const handlePlayerCard = (jugador) => {
    navigate('/PlayerCard', { state: { jugadorId: jugador.id, jugador: jugador } });
  }

  const handleLogout = () => {
    // Eliminar el token del almacenamiento local
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    
    // Redirigir al login o página principal
    navigate("/login");
  };

  

  // Función para agregar/quitar favoritos
const agregarFavorito = async (jugador) => {
  try {
    const userRaw = localStorage.getItem("user");
    const user = JSON.parse(userRaw);

    const clubSelecto = filters.club;

    const res = await fetch("https://scouter-django-app.onrender.com/favoritos/create/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_usuario: user.id_usuario,
        id_player: jugador.id,
        nombre: jugador.name,
        club: clubSelecto ,
        nacionalidad: jugador.nationality,
        posicion: jugador.type || 'Posición N/D' ,
        fecha_nacimiento: jugador.fecha_nacimiento
      }),
    });

    const data = await res.json();
    console.log("🔥 Favorito creado:", data);

    if (data.status === "ok") {
      // Agregarlo a la lista del front
      setFavoritos([...favoritos, {
        id: data.favorito.id_player,
        id_favorito: data.favorito.id_favorito,
        name: data.favorito.nombre,
        position: data.favorito.posicion,
        Equipo: data.favorito.club,
        nationality: data.favorito.nacionalidad,
        image: "/playerImg.jpg",
      }]);
    }

  } catch (error) {
    console.error("❌ Error agregando favorito:", error);
  }
};

const eliminarFavorito = async (jugador) => {
  try {
    if (!jugador.id_favorito) {
      console.error("❌ No existe id_favorito para borrar.");
      return;
    }

    const res = await fetch(
      `https://scouter-django-app.onrender.com/favoritos/delete/${jugador.id_favorito}/`,
      { method: "DELETE" }
    );

    const data = await res.json();
    console.log("Favorito eliminado:", data);

    if (data.status === "ok") {
      setFavoritos(favoritos.filter(fav => fav.id_favorito !== jugador.id_favorito));
    }

  } catch (error) {
    console.error("Error eliminando favorito:", error);
  }
};

const toggleFavorito = (e, jugador) => {
  e.stopPropagation();

  const favorito = favoritos.find(fav => fav.id === jugador.id);

  if (favorito) {
    // Si YA es favorito → eliminar
    eliminarFavorito(favorito);
  } else {
    // Si NO es favorito → agregar
    agregarFavorito(jugador);
  }
};

  // Verificar si un jugador es favorito
const esFavorito = (jugadorId) => {
  return favoritos.some(fav => fav.id === jugadorId);
};

  const jugadoresCount = jugadoresJSON.length;

  return (
    <div className='buscador-container' ref={gradientRef}>
      <nav className="buscador-navbar">
        <div className="buscador-nav-left">
          <a href="/" className="logo" style={{ textDecoration: 'none', color: 'white', cursor: 'pointer' }}>
            <img className="buscador-logo-icon" src="../public/logo.png" alt="logo" />
            <span className="buscador-logo-text font-semibold">Scouter</span>
          </a>
        </div>
        <div className="buscador-nav-right">
          <button onClick={() => navigate('/')} className="buscador-nav-link font-medium">Inicio</button>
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

      <div className='buscador-layout'>
        <aside className='buscador-sidebar'>
          <div className="buscador-filters-container">
            <h3 className="buscador-filters-title font-semibold">Filtros</h3>

            <div className="buscador-filter-group">
              <label className="buscador-label font-medium">Liga</label>
              <select
                id='Ligas'
                name="liga"
                value={filters.liga}
                onChange={handleFilterChange}
                className="buscador-select font-normal"
              >
                <option value="todas">Todas las ligas</option>
                {competitionsJSON.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.name}
                  </option>
                ))}
              </select>
            </div>

            {filters.liga !== 'todas' && (
              <div className="buscador-filter-group">
                <label className="buscador-label font-medium">Club</label>
                <select
                  name="club"
                  value={filters.club}
                  onChange={handleFilterChange}
                  className="buscador-select font-normal"
                >
                  <option value="todas">Seleccione un club</option>
                  {clubesJSON.map((club) => (
                    <option key={club.id} value={club.id}>
                      {club.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button onClick={limpiarFiltros} className="buscador-clear-btn font-semibold">
              Limpiar Filtros
            </button>
          </div>
        </aside>

        <main className='buscador-main'>
          <div className="buscador-results-container">
            <div className="buscador-results-header">
              <h2 className="buscador-results-title font-medium">Resultados de búsqueda</h2>
              <p className="buscador-results-count font-normal">
                {jugadoresCount} {jugadoresCount === 1 ? 'jugador encontrado' : 'jugadores encontrados'}
              </p>
            </div>

            <div className='buscador-players-grid'>
              {jugadoresCount > 0 ? (
                jugadoresJSON.map((jugador) => (
                  <div key={jugador.id} className='buscador-player-card' onClick={() => handlePlayerCard(jugador)}>
                    <button 
                      className={`favorite-btn ${esFavorito(jugador.id) ? 'is-favorite' : ''}`}
                      onClick={(e) => toggleFavorito(e, jugador)}
                      aria-label={esFavorito(jugador.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                    >
                      <svg 
                        width="20" 
                        height="20" 
                        viewBox="0 0 24 24" 
                        fill={esFavorito(jugador.id) ? "currentColor" : "none"}
                        stroke="currentColor" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                      </svg>
                    </button>
                    <img src="public/playerImg.jpg" className='playerPhoto' alt="" />
                    <div className="buscador-player-info">
                      <h3 className="buscador-player-name font-semibold">{jugador.name}</h3>
                      <p className="buscador-player-meta font-normal">
                        <span>{jugador.nationality || 'País desconocido'}</span>
                      </p>
                      <p className="buscador-player-team">{jugador.type || 'Posición N/D'}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-results">No se encontraron jugadores.</p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}