import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Nav, Button, Card, Modal } from 'react-bootstrap';
import {Radar} from 'react-chartjs-2';
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
import '../App.css';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function Dashboard() {
  const navigate = useNavigate();
  const gradientRef = useRef(null);
  const [showModal, setShowModal] = useState(false); 
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [favoritosNuevos, setFavoritosNuevos] = useState([]);
  const [playerStats, setPlayerStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);
  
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
  //Auth
  useEffect(() => {
    Auth();
  }, []);

  //Animacion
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

  //Fetch de Favorito
  useEffect(() => {
  const fetchFavoritos = async () => {
    try {
      const userRaw = localStorage.getItem("user");
      if (!userRaw) {
        console.warn("No hay usuario en localStorage");
        return;
      }

      const user = JSON.parse(userRaw);
      // Ajusta la URL si tu endpoint real difiere
      const res = await fetch(`https://scouter-django-app.onrender.com/favoritos/?id_usuario=${user.id_usuario}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json"
            // Si tu API necesita auth token, agrega Authorization aquí
            // "Authorization": `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      if (!res.ok) {
        console.error("Error al traer favoritos:", res.status, await res.text());
        return;
      }

      const data = await res.json();

      if (data.status !== "ok" || !Array.isArray(data.favoritos)) {
        console.error("Respuesta inesperada al traer favoritos:", data);
        return;
      }

      // Mapeamos al formato que usa tu UI. Guardamos también id_favorito (DB) por si lo necesitás.
      const favoritosAdaptados = data.favoritos.map(fav => ({
        // id: el id que usa tu UI para abrir stats (id_player)
        id: fav.id_player,
        id_favorito: fav.id_favorito, // id en la tabla 'favorito' (útil para borrar)
        name: fav.nombre || `Jugador ${fav.id_player}`,
        position: fav.posicion || '',
        Equipo: fav.club || '',
        nationality: fav.nacionalidad || '',
        // imagen por defecto (tú dijiste que la imagen NO viene desde la DB)
        image: '/public/playerImg.jpg'
      }));

      setFavoritosNuevos(favoritosAdaptados);

    } catch (err) {
      console.error("Exception cargando favoritos:", err);
    }
  };

  fetchFavoritos();
}, []);



  // Cargar estadísticas de la API
  const fetchPlayerStats = async (playerId) => {
    if (!playerId) return;

    try {
      setLoadingStats(true);
      const res = await fetch(`https://scouter-django-app.onrender.com/buscador/player/${playerId}`);
      
      if (!res.ok) {
        throw new Error('Error al obtener estadísticas');
      }

      const data = await res.json();
      setPlayerStats(data.statistics || []);
    } catch (error) {
      console.error("Error al cargar estadísticas:", error);
      setPlayerStats([]);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleBuscadorClick = () => {
    navigate('/Buscador');
  }
  
  const handleCompararJugadoresClick = () => {
    navigate('/Comparar');
  }

  const handlePlayerClick = async (player) => {
    setSelectedPlayer(player);
    setShowModal(true);
    setPlayerStats(null);
    setLoadingStats(true);
    
    // Cargar estadísticas de la API para TODOS los jugadores
    if (player.id) {
      await fetchPlayerStats(player.id);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedPlayer(null);
    setPlayerStats(null);
  };

  const eliminarFavorito = async (player) => {
  try {
    if (!player.id_favorito) {
      console.error("El favorito no tiene id_favorito para borrar.");
      return;
    }

    const res = await fetch(
      `https://scouter-django-app.onrender.com/favoritos/delete/${player.id_favorito}/`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    const data = await res.json();
    console.log("🔥 respuesta DELETE:", data);

    if (data.status === "ok") {
      // sacarlo visualmente de la lista
      setFavoritosNuevos(prev =>
        prev.filter(fav => fav.id_favorito !== player.id_favorito)
      );
    }

  } catch (error) {
    console.error("Error eliminando favorito:", error);
  }
};


  // Calcular promedios de las estadísticas
  const calcularPromedios = (statistics) => {
    if (!statistics || statistics.length === 0) {
      return {
        carries: 0,
        meters_run: 0,
        tackles: 0,
        passes: 0,
        offloads: 0,
        turnovers_won: 0
      };
    }

    const totales = statistics.reduce((acc, stat) => ({
      carries: acc.carries + (stat.carries || 0),
      meters_run: acc.meters_run + (stat.meters_run || 0),
      tackles: acc.tackles + (stat.tackles || 0),
      passes: acc.passes + (stat.passes || 0),
      offloads: acc.offloads + (stat.offloads || 0),
      turnovers_won: acc.turnovers_won + (stat.turnovers_won || 0)
    }), {
      carries: 0,
      meters_run: 0,
      tackles: 0,
      passes: 0,
      offloads: 0,
      turnovers_won: 0
    });

    const cantidad = statistics.length;
    
    return {
      carries: Math.round(totales.carries / cantidad),
      meters_run: Math.round(totales.meters_run / cantidad),
      tackles: Math.round(totales.tackles / cantidad),
      passes: Math.round(totales.passes / cantidad),
      offloads: Math.round(totales.offloads / cantidad),
      turnovers_won: Math.round(totales.turnovers_won / cantidad)
    };
  };

  // Normalizar valores para el radar (escala 0-100)
  const normalizarParaRadar = (promedios) => {
    const maximos = {
      carries: 7,
      meters_run: 50,
      tackles: 12,
      passes: 15,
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

  const getChartData = (player) => {
    // Si tenemos estadísticas de la API
    if (playerStats && playerStats.length > 0) {
      const promedios = calcularPromedios(playerStats);
      const stats = normalizarParaRadar(promedios);
      
      return {
        labels: ['Ataque', 'Velocidad', 'Defensa', 'Pase', 'Técnica', 'Recuperación'],
        datasets: [
          {
            label: player.name,
            data: [
              stats.ataque,
              stats.velocidad,
              stats.defensa,
              stats.pase,
              stats.técnica,
              stats.recuperación
            ],
            backgroundColor: 'rgba(85, 29, 131, 0.36)',
            borderColor: 'rgba(53, 23, 165, 1)',
            borderWidth: 5,
            pointBackgroundColor: 'rgba(255,255,255,1)',
            pointBorderColor: 'rgba(138, 43, 226, 1)',
            pointRadius: 5,
            pointHoverRadius: 7,
          },
        ],
      };
    }
    
    // Valores por defecto mientras carga
    return {
      labels: ['Ataque', 'Velocidad', 'Defensa', 'Pase', 'Técnica', 'Recuperación'],
      datasets: [
        {
          label: player.name,
          data: [50, 50, 50, 50, 50, 50],
          backgroundColor: 'rgba(85, 29, 131, 0.36)',
          borderColor: 'rgba(53, 23, 165, 1)',
          borderWidth: 5,
          pointBackgroundColor: 'rgba(255,255,255,1)',
          pointBorderColor: 'rgba(138, 43, 226, 1)',
          pointRadius: 5,
          pointHoverRadius: 7,
        },
      ],
    };
  };

  const chartOptions = {
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: {
          display: false, 
        },
        angleLines: {
          color: 'rgba(137, 43, 226, 1)',
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.32)',
        },
        pointLabels: {
          color: 'rgba(255, 255, 255, 0.74)',
          font: { size: 14, weight: 500 },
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
  };

  const totalFavoritos =  favoritosNuevos.length;

  return (
    <div className="dashboard-container" ref={gradientRef}>
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <a href="/" className="logo" style={{ textDecoration: 'none', color: 'white', cursor: 'pointer' }}>
              <img className="sidebar-logo-icon" src="../public/logo.png" alt="" />
              <span className="sidebar-logo-text">Scouter</span>
            </a>
          </div>
        </div>
        
        <Nav className="sidebar-nav">
          <Nav.Link href="#Dashboard" className="sidebar-nav-item active">
            <span>Inicio</span>
          </Nav.Link>
          <Nav.Link onClick={handleBuscadorClick} className="sidebar-nav-item">
            <span>Buscar</span>
          </Nav.Link>
          <Nav.Link href='#Favoritos' className="sidebar-nav-item">
            <span>Mis favoritos</span>
          </Nav.Link>
          <Nav.Link onClick={handleCompararJugadoresClick} className="sidebar-nav-item">
            <span>Comparar Jugadores</span>
          </Nav.Link>
          
          <Button className="sidebar-logout" onClick={handleLogout}>
            <span>Log out</span>
          </Button>
        </Nav>
      </div>

      <div className="dashboard-main">
        <div className="dashboard-header-section">
          <h1 id='Dashboard' className="dashboard-title">Dashboard Principal</h1>
          <p className="dashboard-subtitle">Hecho un vistazo rapidamente a todos tus jugadores actualmente</p>
        </div>

        <div className="dashboard-cards-grid">
          <Card className="dashboard-card">
            <Card.Body className='favoritos-card'>
              <h3 className="dashboard-card-title">Favoritos</h3>
              <p style={{fontSize: '2.5rem', fontWeight: 'bold', margin: '10px 0'}}>{totalFavoritos}</p>
            </Card.Body>
          </Card>
          <Card className="dashboard-card">
            <Card.Body className='Posicion-card'>
              <h3 className="dashboard-card-title">Posicion mas buscada</h3>
            </Card.Body>
          </Card>
          <Card className="dashboard-card">
            <Card.Body className='Jugador-card'>
              <h3 className="dashboard-card-title">Seguidos</h3>
            </Card.Body>
          </Card>
        </div>

        <div className="dashboard-favorites-section">
          <h2 id='Favoritos' className="dashboard-favorites-title">Tus favoritos</h2>
          <div className='player-photos-grid'>
           

            {/* NUEVOS FAVORITOS DEL BUSCADOR */}
            {favoritosNuevos.map((player) => (
              <div
                key={player.id}
                className="player-photo-card"
                onClick={() => handlePlayerClick(player)}
              >
                <button 
                  className="remove-favorite-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    eliminarFavorito(player);
                  }}
                  aria-label="Eliminar de favoritos"
                >
                  ×
                </button>
                <img
                  src={player.image || "public/playerImg.jpg"}
                  alt={player.name}
                  className="player-photo-image"
                />
                <div className="player-photo-overlay">
                  <span>{player.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal show={showModal} onHide={handleCloseModal} centered size="lg" className="player-modal">
        <Modal.Header closeButton className="modal-header-custom">
          <Modal.Title>{selectedPlayer?.nombre}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-custom">
          {selectedPlayer && (
            <div className="modal-content-grid">
              <div className="modal-left-side">
                <img
                  src={selectedPlayer.image || "public/playerImg.jpg"}
                  alt={selectedPlayer.name}
                  className="modal-player-image"
                />
                <div className="modal-player-info">
                  <p><strong>Posición:</strong> { selectedPlayer.position || 'N/D'}</p>
                  
                  <p><strong>Carta:</strong> {selectedPlayer.Card || 'Normal'}</p>
                  <p><strong>Equipo Actual:</strong> { selectedPlayer.nationality || 'N/D'}</p>
                  {selectedPlayer.height && <p><strong>Altura:</strong> {selectedPlayer.height} cm</p>}
                  {selectedPlayer.weight && <p><strong>Peso:</strong> {selectedPlayer.weight} kg</p>}
                </div>
              </div>

              <div className="modal-right-side">
                {loadingStats ? (
                  <div style={{ textAlign: 'center', color: 'white', padding: '20px' }}>
                    <p>Cargando estadísticas...</p>
                  </div>
                ) : (
                  <Radar data={getChartData(selectedPlayer)} options={chartOptions} />
                )}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer className="modal-footer-custom">
          <Button 
            variant="primary" 
            onClick={() => {
              navigate('/playercard', { 
                state: { jugador: selectedPlayer } 
              });
            }}
            className="modal-btn-view"
          >
            Ver Perfil Completo →
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}