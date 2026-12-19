import React from 'react';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import HeroInteractive from './components/home/HeroInteractive.jsx';
import NosotrosSection from './sections/NosotrosSection.jsx';
import PlanesSection from './sections/PlanesSection.jsx';
import ContactoSection from './sections/ContactoSection.jsx';
// Secciones preparadas para futuras fases:
// import SistemaSection from './sections/SistemaSection.jsx';
// import AppSection from './sections/AppSection.jsx';

export default function App() {
  return (
    <div className="min-h-screen w-full bg-black text-white">
      <Navbar />
      <main>
        <HeroInteractive />
        <NosotrosSection />
        <PlanesSection />
        <ContactoSection />
      </main>
      <Footer />
    </div>
  );
}
