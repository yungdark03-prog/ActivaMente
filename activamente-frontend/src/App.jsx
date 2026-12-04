import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import BannerCookies from './BannerCookies';
import InstalarApp from './InstalarApp';
import PanelAccesibilidad, { IconoAccesibilidad } from './PanelAccesibilidad';
import { useTemaOscuro } from './tema';
import {
  useAccesibilidad,
  abrirPanelAccesibilidad,
  anunciarLectores,
  detenerLecturaVoz
} from './accesibilidad';

// Code Splitting: cada vista se descarga solo cuando el usuario entra a ella
const Login = lazy(() => import('./Login'));
const Registro = lazy(() => import('./Registro'));
const VerificarEmail = lazy(() => import('./VerificarEmail'));
const RestablecerPassword = lazy(() => import('./RestablecerPassword'));
const Legal = lazy(() => import('./Legal'));
const Layout = lazy(() => import('./Layout'));
const Inicio = lazy(() => import('./Inicio'));
const Rutina = lazy(() => import('./Rutina'));
const MapaZonas = lazy(() => import('./MapaZonas'));
const Ajustes = lazy(() => import('./Ajustes'));
const NotFound = lazy(() => import('./NotFound'));

const TITULOS_RUTA = {
  '/': 'Iniciar Sesión — ActivaMente',
  '/registro': 'Crear Cuenta — ActivaMente',
  '/verificar-email': 'Verificar Correo — ActivaMente',
  '/restablecer-password': 'Restablecer Contraseña — ActivaMente',
  '/privacidad': 'Aviso de Privacidad — ActivaMente',
  '/terminos': 'Términos y Deslinde Médico — ActivaMente',
  '/app/inicio': 'Inicio y Progreso — ActivaMente',
  '/app/rutinas': 'Generador de Rutinas — ActivaMente',
  '/app/mapa': 'Zonas Activas al Aire Libre — ActivaMente',
  '/app/ajustes': 'Ajustes y Accesibilidad — ActivaMente'
};

function GestorRutasAccesible() {
  const location = useLocation();

  useEffect(() => {
    const titulo = TITULOS_RUTA[location.pathname] || 'ActivaMente — Pausas Activas y Bienestar';
    document.title = titulo;
    detenerLecturaVoz();
    anunciarLectores(`Navegaste a ${titulo.replace(' — ActivaMente', '')}.`);
  }, [location.pathname]);

  return null;
}

function CargandoPantalla() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] text-gray-500 font-sans gap-3"
    >
      <div
        aria-hidden="true"
        className="w-10 h-10 border-4 border-blue-200 border-t-[#0284C7] rounded-full animate-spin"
      />
      <p className="text-xs font-semibold tracking-wide">Cargando ActivaMente...</p>
    </div>
  );
}

function BarraControlesPublicos() {
  const location = useLocation();
  const { temaOscuro, alternarTema } = useTemaOscuro();
  const { ajustesActivos } = useAccesibilidad();

  // En rutas privadas (/app/*) los botones ya están integrados en la barra lateral y superior de Layout
  if (location.pathname.startsWith('/app')) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Controles rápidos de accesibilidad y tema"
      className="fixed top-4 right-4 z-50 flex items-center gap-2"
    >
      <button
        type="button"
        onClick={() => abrirPanelAccesibilidad(true)}
        title="Opciones de Accesibilidad (Alt + A)"
        aria-label={`Abrir menú de accesibilidad (Alt + A)${ajustesActivos > 0 ? `, ${ajustesActivos} ajustes activos` : ''}`}
        className="relative flex items-center gap-1.5 bg-white/95 backdrop-blur-md border border-gray-200 px-3.5 py-2 rounded-full shadow-md text-xs font-bold text-[#0F172A] hover:border-[#0284C7] transition-all cursor-pointer"
      >
        <IconoAccesibilidad className="w-4 h-4 text-[#0284C7]" />
        <span className="hidden sm:inline">Accesibilidad</span>
        {ajustesActivos > 0 && (
          <span
            aria-hidden="true"
            className="ml-0.5 min-w-[1.15rem] h-[1.15rem] px-1 rounded-full bg-[#0284C7] text-white text-[10px] font-extrabold flex items-center justify-center"
          >
            {ajustesActivos}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={alternarTema}
        title={temaOscuro ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
        aria-label={temaOscuro ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
        aria-pressed={temaOscuro}
        className="flex items-center gap-2 bg-white/95 backdrop-blur-md border border-gray-200 px-3.5 py-2 rounded-full shadow-md text-xs font-bold text-[#0F172A] hover:border-[#0284C7] transition-all cursor-pointer"
      >
        <span className="text-sm leading-none" aria-hidden="true">{temaOscuro ? '🌙' : '☀️'}</span>
        <span className="hidden sm:inline">{temaOscuro ? 'Modo Oscuro' : 'Modo Claro'}</span>
      </button>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>
      <GestorRutasAccesible />
      <BarraControlesPublicos />
      <Suspense fallback={<CargandoPantalla />}>
        <Routes>
          {/* Rutas Públicas (Pantalla completa) */}
          <Route path="/" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/verificar-email" element={<VerificarEmail />} />
          <Route path="/restablecer-password" element={<RestablecerPassword />} />
          <Route path="/privacidad" element={<Legal />} />
          <Route path="/terminos" element={<Legal />} />

          {/* Rutas Privadas (Con barra lateral / móvil) */}
          <Route path="/app" element={<Layout />}>
            <Route index element={<Navigate to="inicio" replace />} />
            <Route path="inicio" element={<Inicio />} />
            <Route path="rutinas" element={<Rutina />} />
            <Route path="mapa" element={<MapaZonas />} />
            <Route path="ajustes" element={<Ajustes />} />
          </Route>

          {/* Ruta 404 para cualquier URL inexistente */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <PanelAccesibilidad />
      <InstalarApp />
      <BannerCookies />
      <Analytics />
    </BrowserRouter>
  );
}

export default App;
