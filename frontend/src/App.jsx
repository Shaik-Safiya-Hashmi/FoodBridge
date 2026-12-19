import { BrowserRouter, Routes, Route } from "react-router-dom";

import BackendTest from "./BackendTest";

import Navbar from "./components/layout/Navbar";
import Hero from "./components/home/Hero";
import Impact from "./components/home/Impact";
import HowItWorks from "./components/home/HowItWorks";

import Register from "./pages/Register";
import Login from "./pages/Login";
import DonorDashboard from "./pages/donor/DonorDashboard";
import RecipientDashboard from "./pages/recipient/RecipientDashboard";
import VolunteerDashboard from "./pages/volunteer/VolunteerDashboard";
import { AuthProvider } from "./context/AuthContext";

function HomePage() {
  return (
    <>
      <BackendTest />
      <Navbar />
      <main>
        <Hero />
        <Impact />
        <HowItWorks />
      </main>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/donor/dashboard" element={<DonorDashboard />} />
          <Route path="/recipient/dashboard" element={<RecipientDashboard />} />
          <Route path="/volunteer/dashboard" element={<VolunteerDashboard />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;