import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Users from "./pages/Users";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Portfolio from "./pages/Portfolio";
import Market from "./pages/Market";
import Transactions from "./pages/Transactions";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/users" element={<Users />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/portfolio/:userId" element={<Portfolio />} />
        <Route path="/market" element={<Market />} />
        <Route path="/transactions/:userId" element={<Transactions />} />
      </Routes>
    </BrowserRouter>
  );
}
