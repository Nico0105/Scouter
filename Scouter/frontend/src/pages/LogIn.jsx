import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

export default function LogIn() {

  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); 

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

  const handleLogin = async (e) => {
    e.preventDefault();
    
     try {
      const res = await fetch("https://scouter-django-app.onrender.com/api/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.status === "ok") {
        // Guardamos el token en localStorage
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        navigate('/dashboard')

        alert("Login exitoso!");
      } else {
        setError(data.message);
        console.log(data.message)
      }

      
    } catch (err) {
      setError("Error de conexión con el servidor");
      console.log("error", err);
    }

  };

  const handleRegister = () => {
    navigate('/register');
    console.log('Redirect to register');
  };

  const gradientRef = useRef(null);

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
    <div className="login-page-container" ref={gradientRef}>
       <div className="header">
        <a href="/" className="logo" style={{ textDecoration: 'none', color: 'white', cursor: 'pointer' }}>
          <img className = "logo-icon" src="../public/Logo.png" alt="logo" />
          <span className="logo-text">Scouter</span>
        </a>
      </div>
       {/* Login Container */}
      <div className="login-container">
        <div className="login-box">
          <h1 className="title">Login</h1>
          
          <div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="text"
                placeholder="Ingresa tu usuario"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="forgot-password">
              <a href="#forgot">¿Olvidaste tu contraseña?</a>
            </div>

            <button 
              onClick={handleLogin} className="btn btn-login">
              Log In
            </button>

            <div className="divider">o</div>

            <button onClick={handleRegister} className="btn btn-register">
              Registrarse
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}