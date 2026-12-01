import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import api from './api';
import Chatbot from './Chatbot';
import { useTemaOscuro, aplicarTemaDOM } from './tema';
import { useAccesibilidad, abrirPanelAccesibilidad } from './accesibilidad';
import { IconoAccesibilidad } from './PanelAccesibilidad';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { temaOscuro, alternarTema } = useTemaOscuro();
  const { ajustesActivos } = useAccesibilidad();
  const [avatarUrl, setAvatarUrl] = useState(
    localStorage.getItem('fotoPerfil') || 'https://api.dicebear.com/7.x/notionists/svg?seed=Ramses'
  );
  const [perfilVerificacion, setPerfilVerificacion] = useState({
    cargado: false,
    emailVerificado: true,
    diasRestantes: 7,
    email: '',
    frecuenciaRecordatorioMin: 0
  });
  const [mostrarChatbot, setMostrarChatbot] = useState(
    localStorage.getItem('chatbotHabilitado') !== 'false'
  );

  useEffect(() => {
    const cargarEstadoPerfil = () => {
      setAvatarUrl(localStorage.getItem('fotoPerfil') || 'https://api.dicebear.com/7.x/notionists/svg?seed=Ramses');
      api.get('/usuarios/perfil').then((res) => {
        if (res.data?.fotoPerfil) {
          localStorage.setItem('fotoPerfil', res.data.fotoPerfil);
          setAvatarUrl(res.data.fotoPerfil);
        }
        if (res.data?.temaOscuro !== undefined) {
          aplicarTemaDOM(Boolean(res.data.temaOscuro));
        }

        const botActivo = res.data?.chatbotHabilitado !== undefined
          ? Boolean(res.data.chatbotHabilitado)
          : (localStorage.getItem('chatbotHabilitado') !== 'false');
        setMostrarChatbot(botActivo);
        localStorage.setItem('chatbotHabilitado', String(botActivo));

        setPerfilVerificacion({
          cargado: true,
          emailVerificado: Boolean(res.data?.emailVerificado),
          diasRestantes: res.data?.diasRestantesVerificacion ?? 7,
          email: res.data?.email || '',
          frecuenciaRecordatorioMin: Number(res.data?.frecuenciaRecordatorioMin || 0)
        });
      }).catch((err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/');
        }
      });
    };
    window.addEventListener('perfilActualizado', cargarEstadoPerfil);
    cargarEstadoPerfil();
    return () => window.removeEventListener('perfilActualizado', cargarEstadoPerfil);
  }, [navigate]);

  // Temporizador inteligente de recordatorios de pausa activa
  useEffect(() => {
    const mins = perfilVerificacion.frecuenciaRecordatorioMin;
    if (!mins || mins <= 0) return;

    const timer = setInterval(() => {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('🧘 ¡Hora de tu pausa activa en ActivaMente!', {
          body: `Han pasado ${mins} minutos. Tómate unos minutos para estirar y despejar tu mente.`
        });
      }
    }, mins * 60 * 1000);

    return () => clearInterval(timer);
  }, [perfilVerificacion.frecuenciaRecordatorioMin]);

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  const menu = [
    {
      path: '/app/inicio',
      title: 'Inicio',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
    },
    {
      path: '/app/rutinas',
      title: 'Generador',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    },
    {
      path: '/app/mapa',
      title: 'Zonas Activas (Mapa)',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    },
    {
      path: '/app/ajustes',
      title: 'Ajustes',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    }
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#F8FAFC] text-gray-800 font-sans">
      {/* BARRA SUPERIOR MÓVIL (Con safe-area para Dynamic Island en iPhone 15) */}
      <header className="md:hidden bg-[#1E1B29] text-white px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] flex items-center justify-between sticky top-0 z-40 shadow-md">
        <Link to="/app/inicio" className="flex items-center gap-2.5">
          <img
            src="/Logo barra lateral.svg"
            alt="ActivaMente"
            className="w-8 h-8 object-contain"
          />
          <span className="font-extrabold text-base tracking-tight">ActivaMente</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => abrirPanelAccesibilidad(true)}
            className="relative w-8 h-8 rounded-xl bg-[#2E2A3A] hover:bg-[#3B364A] flex items-center justify-center text-sky-300 hover:text-white transition-colors cursor-pointer"
            title="Opciones de Accesibilidad (Alt + A)"
            aria-label={`Abrir menú de accesibilidad${ajustesActivos > 0 ? `, ${ajustesActivos} ajustes activos` : ''}`}
          >
            <IconoAccesibilidad className="w-4 h-4" />
            {ajustesActivos > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 min-w-[1rem] h-4 px-0.5 rounded-full bg-[#0284C7] text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-[#1E1B29]"
              >
                {ajustesActivos}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={alternarTema}
            aria-pressed={temaOscuro}
            className="w-8 h-8 rounded-xl bg-[#2E2A3A] hover:bg-[#3B364A] flex items-center justify-center text-sm transition-colors cursor-pointer"
            title={temaOscuro ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
            aria-label={temaOscuro ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
          >
            <span aria-hidden="true">{temaOscuro ? '🌙' : '☀️'}</span>
          </button>
          <Link to="/app/ajustes" className="w-8 h-8 rounded-full border border-white/20 overflow-hidden" title="Mi Perfil" aria-label="Ir a mi perfil y ajustes">
            <img src={avatarUrl} alt="Foto de perfil" className="w-full h-full object-cover bg-gray-100" />
          </Link>
          <button
            type="button"
            onClick={cerrarSesion}
            className="p-2 text-gray-300 hover:text-red-400 rounded-lg transition-colors cursor-pointer"
            title="Cerrar Sesión"
            aria-label="Cerrar Sesión"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </header>

      {/* BARRA LATERAL ESCRITORIO */}
      <aside aria-label="Barra lateral de navegación" className="hidden md:flex w-20 bg-[#1E1B29] text-gray-400 flex-col justify-between items-center py-6 border-r border-[#1E1B29] fixed h-full z-50">
        {/* PARTE SUPERIOR: Logo y Navegación */}
        <div className="flex flex-col gap-8 items-center w-full">
          <Link to="/app/inicio" className="w-12 h-12 flex items-center justify-center transition-transform hover:scale-105" title="ActivaMente — Inicio" aria-label="ActivaMente, ir al inicio">
            <img
              src="/Logo barra lateral.svg"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-contain"
            />
          </Link>

          <nav className="flex flex-col gap-6 w-full items-center" aria-label="Navegación principal">
            {menu.map((item) => {
              const activo = location.pathname.includes(item.path);
              const mostrarAlertaAjustes =
                item.path === '/app/ajustes' &&
                perfilVerificacion.cargado &&
                !perfilVerificacion.emailVerificado;
              return (
                <Link key={item.path} to={item.path} title={item.title} aria-label={item.title} aria-current={activo ? 'page' : undefined}
                  className={`relative p-3 rounded-xl transition-all ${activo ? 'bg-[#2E2A3A] text-white shadow-inner' : 'hover:text-white hover:bg-[#2E2A3A]'}`}>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">{item.icon}</svg>
                  {mostrarAlertaAjustes && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-[#1E1B29]" aria-label="Cuenta pendiente de verificación" title="Cuenta pendiente de verificación" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* PARTE INFERIOR: Accesibilidad, Modo Oscuro/Claro, Botón de Salir y Foto de Perfil */}
        <div className="flex flex-col gap-4 items-center w-full">
          <button
            type="button"
            onClick={() => abrirPanelAccesibilidad(true)}
            className="relative p-3 text-sky-300 hover:text-white bg-[#2E2A3A]/70 hover:bg-[#2E2A3A] rounded-xl transition-all cursor-pointer"
            title="Opciones de Accesibilidad (Alt + A)"
            aria-label={`Abrir menú de accesibilidad (Alt + A)${ajustesActivos > 0 ? `, ${ajustesActivos} ajustes activos` : ''}`}
          >
            <IconoAccesibilidad className="w-5 h-5" />
            {ajustesActivos > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 min-w-[1.1rem] h-[1.1rem] px-0.5 rounded-full bg-[#0284C7] text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-[#1E1B29]"
              >
                {ajustesActivos}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={alternarTema}
            aria-pressed={temaOscuro}
            className="p-3 text-gray-300 hover:text-white bg-[#2E2A3A]/70 hover:bg-[#2E2A3A] rounded-xl transition-all cursor-pointer text-lg leading-none"
            title={temaOscuro ? 'Modo Oscuro activo (clic para Modo Claro)' : 'Modo Claro activo (clic para Modo Oscuro)'}
            aria-label={temaOscuro ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
          >
            <span aria-hidden="true">{temaOscuro ? '🌙' : '☀️'}</span>
          </button>

          <button
            type="button"
            onClick={cerrarSesion}
            className="p-3 text-gray-400 hover:text-red-400 hover:bg-[#2E2A3A] rounded-xl transition-all cursor-pointer"
            title="Cerrar Sesión"
            aria-label="Cerrar Sesión"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>

          <Link to="/app/ajustes" className="w-10 h-10 rounded-full border-2 border-transparent hover:border-[#0284C7] overflow-hidden transition-all cursor-pointer" title="Mi Perfil" aria-label="Mi Perfil y Ajustes">
            <img
              src={avatarUrl}
              alt="Foto de perfil"
              className="w-full h-full object-cover bg-gray-100"
            />
          </Link>
        </div>
      </aside>

      {/* BARRA INFERIOR MÓVIL (Con safe-area para barra de inicio en iPhone) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1E1B29]/95 backdrop-blur-md text-gray-400 border-t border-[#2E2A3A] flex justify-around items-center pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-1 z-40" aria-label="Navegación móvil">
        {menu.map((item) => {
          const activo = location.pathname.includes(item.path);
          const mostrarAlertaAjustes =
            item.path === '/app/ajustes' &&
            perfilVerificacion.cargado &&
            !perfilVerificacion.emailVerificado;
          const etiquetaCorta = item.path.includes('mapa') ? 'Zonas' : item.title;
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={activo ? 'page' : undefined}
              className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold transition-all ${
                activo ? 'text-white bg-[#2E2A3A]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">{item.icon}</svg>
              <span>{etiquetaCorta}</span>
              {mostrarAlertaAjustes && (
                <span aria-hidden="true" className="absolute top-1 right-2 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-[#1E1B29]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* ÁREA DE CONTENIDO PRINCIPAL */}
      <main id="contenido-principal" tabIndex={-1} className="flex-1 ml-0 md:ml-20 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto w-full focus:outline-none">
        <div className="max-w-7xl mx-auto">
          {perfilVerificacion.cargado &&
            !perfilVerificacion.emailVerificado &&
            !location.pathname.includes('/app/ajustes') && (
              <div role="status" className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-900 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true">⚠️</span>
                  <span>
                    Tu correo (<strong>{perfilVerificacion.email}</strong>) aún no está confirmado. Tienes{' '}
                    <strong>{perfilVerificacion.diasRestantes} días</strong> antes de que la cuenta se elimine automáticamente.
                  </span>
                </div>
                <Link
                  to="/app/ajustes"
                  className="bg-amber-900 hover:bg-amber-950 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all whitespace-nowrap self-start sm:self-auto"
                >
                  Confirmar o reenviar en Ajustes →
                </Link>
              </div>
            )}
          <Outlet />
        </div>
      </main>

      {/* ASISTENTE VIRTUAL FLOTANTE (MENTI) */}
      {mostrarChatbot && <Chatbot />}
    </div>
  );
}