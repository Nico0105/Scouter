import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

export default function Register() {
  const navigate = useNavigate();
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

  
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = (e) => {
    navigate('/Login');

  }

  const handleRegister = async (e) => {
    e.preventDefault();

    // Validación simple
    if (formData.password !== formData.confirmPassword) {
      alert("Las contraseñas no coinciden");
      return;
    }

    try {
      const res = await fetch("https://scouter-django-app.onrender.com/api/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          username: formData.username,
          password: formData.password,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        console.log("Usuario registrado:", data);
        alert("Registro exitoso 🎉");

        // Redirige al login
        navigate("/login");
      } else {
        const errorData = await res.json();
        console.error("Error en el registro:", errorData);
        alert("Error al registrarse. Verifica los datos.");
      }
    } catch (error) {
      console.error("Error en el servidor:", error);
      alert("Hubo un problema con el servidor.");
    }
  };

  return (
    <div className="container login-page-container" ref={gradientRef}>
       {/* pegas la home */}
       <div className="header">
        <a href="/" className="logo" style={{ textDecoration: 'none', color: 'white', cursor: 'pointer' }}>
          <img className = "logo-icon" src="../public/Logo.png" alt="logo" />
          <span className="logo-text">Scouter</span>
        </a>
      </div>
      {/* Register Container */}
      <div className="login-container">
        <div className="login-box register-box">
          <h1 className="title">Registrarse</h1>
          <div>

            
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                name="username"
                placeholder="Elige un nombre de usuario"
                value={formData.username}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                placeholder="Ingresa tu email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Crea una contraseña"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Confirmar Password</label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirma tu contraseña"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>

            <button 
              onClick={handleRegister}
              className="btn btn-login"
            >
              Crear Cuenta
            </button>

            <div className="divider">o</div>

            <button 
              onClick={handleLogin}
              className="btn btn-register"
            >
              Ya tengo cuenta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}