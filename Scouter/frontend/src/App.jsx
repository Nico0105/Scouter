import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LogIn from "./pages/LogIn.jsx"; 
import Home from "./pages/Home.jsx";
import Buscador from './pages/Buscador.jsx';
import Register from "./pages/Register.jsx";
import Dashboard from './pages/Dashboard.jsx';
import Comparar from './pages/Comparar.jsx';
import PlayerCard from './pages/PlayerCard.jsx';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LogIn />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard/>} />
        <Route path='/buscador' element={<Buscador/>} />
        <Route path='/playercard' element={<PlayerCard/>} />
        <Route path='/Comparar' element={<Comparar/>} />
      </Routes>
    </Router>
  );
}