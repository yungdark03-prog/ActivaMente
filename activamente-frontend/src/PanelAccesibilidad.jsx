import { useState, useEffect, useRef } from 'react';
import {
  useAccesibilidad,
  ESCALAS_TEXTO,
  FILTROS_DALTONISMO,
  PERFILES_RAPIDOS,
  soportaVoz,
  leerEnVozAlta,
  detenerLecturaVoz,
  anunciarLectores
} from './accesibilidad';
import { useTemaOscuro } from './tema';

function InterruptorAccesibilidad({ id, titulo, descripcion, icono, activo, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-gray-200 bg-[#F8FAFC] hover:border-[#0284C7] transition-colors">
      <div className="flex items-start gap-2.5 min-w-0">
        <span className="text-lg leading-none mt-0.5 shrink-0" aria-hidden="true">
          {icono}
        </span>
        <div className="min-w-0">
          <label htmlFor={id} className="block text-xs font-bold text-[#0F172A] cursor-pointer">
            {titulo}
          </label>
          {descripcion && (
            <p className="text-[11px] text-gray-500 leading-snug mt-0.5">{descripcion}</p>
          )}
        </div>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={activo}
        onClick={() => onChange(!activo)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
          activo ? 'bg-[#0284C7]' : 'bg-gray-300'
        }`}
      >
        <span className="sr-only">
          {activo ? `Desactivar ${titulo}` : `Activar ${titulo}`}
        </span>
        <span
          aria-hidden="true"
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            activo ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

/**
 * Ícono universal de accesibilidad en SVG limpio
 */
export function IconoAccesibilidad({ className = 'w-5 h-5' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="4.5" r="2" />
      <path d="M5 8.5h14" />
      <path d="M12 8.5v5.5" />
      <path d="M8.5 20l3.5-6 3.5 6" />
    </svg>
  );
}

export default function PanelAccesibilidad() {
  const { config, actualizar, aplicarPerfil, restablecer, leyendoVoz, ajustesActivos } = useAccesibilidad();
  const { temaOscuro, alternarTema } = useTemaOscuro();

  const [abierto, setAbierto] = useState(false);
  const [anuncioPolite, setAnuncioPolite] = useState('');
  const [anuncioAssertive, setAnuncioAssertive] = useState('');
  const [posGuiaY, setPosGuiaY] = useState(240);

  const panelRef = useRef(null);
  const botonCerrarRef = useRef(null);
  const elementoPrevioRef = useRef(null);

  // Escuchar eventos globales de apertura y anuncios para lectores de pantalla
  useEffect(() => {
    const handleToggle = (e) => {
      if (typeof e.detail === 'boolean') {
        setAbierto(e.detail);
      } else {
        setAbierto((prev) => !prev);
      }
    };

    const handleAnunciar = (e) => {
      const { mensaje, prioridad } = e.detail || {};
      if (!mensaje) return;
      if (prioridad === 'assertive') {
        setAnuncioAssertive('');
        requestAnimationFrame(() => setAnuncioAssertive(mensaje));
      } else {
        setAnuncioPolite('');
        requestAnimationFrame(() => setAnuncioPolite(mensaje));
      }
    };

    const handleGlobalKey = (e) => {
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setAbierto((prev) => !prev);
      }
    };

    window.addEventListener('a11yTogglePanel', handleToggle);
    window.addEventListener('a11yAnunciar', handleAnunciar);
    window.addEventListener('keydown', handleGlobalKey);

    return () => {
      window.removeEventListener('a11yTogglePanel', handleToggle);
      window.removeEventListener('a11yAnunciar', handleAnunciar);
      window.removeEventListener('keydown', handleGlobalKey);
    };
  }, []);

  // Trampa de foco y cierre con tecla Escape cuando el diálogo está abierto
  useEffect(() => {
    if (!abierto) return;

    elementoPrevioRef.current = document.activeElement;
    setTimeout(() => {
      botonCerrarRef.current?.focus();
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setAbierto(false);
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const primero = focusables[0];
        const ultimo = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === primero) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primero.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (elementoPrevioRef.current && typeof elementoPrevioRef.current.focus === 'function') {
        elementoPrevioRef.current.focus();
      }
    };
  }, [abierto]);

  // Seguimiento de la guía horizontal de lectura (ratón, tacto y foco de teclado)
  useEffect(() => {
    if (!config.guiaLectura) return;

    const handlePointer = (e) => {
      setPosGuiaY(e.clientY);
    };

    const handleFocusIn = (e) => {
      const rect = e.target?.getBoundingClientRect?.();
      if (rect && rect.height > 0) {
        setPosGuiaY(rect.top + rect.height / 2);
      }
    };

    window.addEventListener('mousemove', handlePointer, { passive: true });
    window.addEventListener('focusin', handleFocusIn);

    return () => {
      window.removeEventListener('mousemove', handlePointer);
      window.removeEventListener('focusin', handleFocusIn);
    };
  }, [config.guiaLectura]);

  const cambiarEscala = (direccion) => {
    const idxActual = ESCALAS_TEXTO.findIndex((e) => Number(e.valor) === Number(config.escalaTexto));
    const base = idxActual === -1 ? 0 : idxActual;
    const siguienteIdx = Math.max(0, Math.min(ESCALAS_TEXTO.length - 1, base + direccion));
    const elegida = ESCALAS_TEXTO[siguienteIdx];
    actualizar({ escalaTexto: elegida.valor }, `Tamaño de texto ajustado a ${elegida.etiqueta}.`);
  };

  const leerContenidoPrincipal = () => {
    if (leyendoVoz) {
      detenerLecturaVoz();
      anunciarLectores('Lectura en voz alta detenida.');
      return;
    }

    const seleccion = window.getSelection?.()?.toString?.().trim();
    const contenedor = document.getElementById('contenido-principal') || document.querySelector('main') || document.body;
    const texto = seleccion || contenedor?.innerText || '';

    if (!texto.trim()) {
      anunciarLectores('No se encontró texto visible para leer.');
      return;
    }

    leerEnVozAlta(texto.slice(0, 3500));
  };

  return (
    <>
      {/* Filtros SVG invisibles para daltonismo */}
      <svg
        className="sr-only"
        aria-hidden="true"
        focusable="false"
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
      >
        <defs>
          <filter id="a11y-filter-protanopia">
            <feColorMatrix
              type="matrix"
              values="0.567 0.433 0     0 0
                      0.558 0.442 0     0 0
                      0     0.242 0.758 0 0
                      0     0     0     1 0"
            />
          </filter>
          <filter id="a11y-filter-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0   0 0
                      0.7   0.3   0   0 0
                      0     0.3   0.7 0 0
                      0     0     0   1 0"
            />
          </filter>
          <filter id="a11y-filter-tritanopia">
            <feColorMatrix
              type="matrix"
              values="0.95 0.05  0     0 0
                      0    0.433 0.567 0 0
                      0    0.475 0.525 0 0
                      0    0     0     1 0"
            />
          </filter>
        </defs>
      </svg>

      {/* Regiones vivas globales para lectores de pantalla */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {anuncioPolite}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">
        {anuncioAssertive}
      </div>

      {/* Guía visual horizontal de lectura */}
      {config.guiaLectura && (
        <div
          aria-hidden="true"
          className="fixed inset-x-0 pointer-events-none z-[70]"
          style={{ top: `${Math.max(0, posGuiaY - 22)}px` }}
        >
          <div className="h-11 border-y-2 border-amber-500/90 bg-amber-300/15 shadow-sm" />
        </div>
      )}

      {/* Panel lateral / modal de accesibilidad */}
      {abierto && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm flex justify-end font-sans"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAbierto(false);
          }}
        >
          <div
            ref={panelRef}
            id="panel-accesibilidad-dialogo"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-panel-accesibilidad"
            className="w-full max-w-md bg-white text-gray-800 h-full shadow-2xl border-l border-gray-200 flex flex-col overflow-hidden"
          >
            {/* Cabecera */}
            <div className="bg-gradient-to-r from-[#1E1B29] to-[#0284C7] text-white p-5 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                  <IconoAccesibilidad className="w-6 h-6" />
                </div>
                <div>
                  <h2 id="titulo-panel-accesibilidad" className="text-base font-extrabold leading-tight">
                    Centro de Accesibilidad
                  </h2>
                  <p className="text-[11px] text-blue-100 mt-0.5">
                    {ajustesActivos > 0
                      ? `${ajustesActivos} ${ajustesActivos === 1 ? 'ajuste activo' : 'ajustes activos'} • Atajo Alt + A`
                      : 'Personaliza lectura, contraste, voz y navegación (Alt + A)'}
                  </p>
                </div>
              </div>

              <button
                ref={botonCerrarRef}
                type="button"
                onClick={() => setAbierto(false)}
                aria-label="Cerrar panel de accesibilidad"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Contenido desplazable */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* 1. PERFILES RÁPIDOS DE 1 CLIC */}
              <section aria-labelledby="a11y-sec-perfiles">
                <h3 id="a11y-sec-perfiles" className="text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-2.5">
                  Perfiles rápidos (1 clic)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {PERFILES_RAPIDOS.map((perfil) => (
                    <button
                      key={perfil.id}
                      type="button"
                      onClick={() => aplicarPerfil(perfil)}
                      className="p-3 rounded-2xl border border-gray-200 bg-[#F8FAFC] hover:border-[#0284C7] hover:bg-[#F0F9FF] text-left transition-all cursor-pointer flex flex-col gap-1"
                    >
                      <span className="text-sm font-extrabold text-[#0F172A] flex items-center gap-1.5">
                        <span aria-hidden="true">{perfil.icono}</span>
                        {perfil.nombre}
                      </span>
                      <span className="text-[11px] text-gray-500 leading-snug">
                        {perfil.descripcion}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* 2. TAMAÑO DE TEXTO */}
              <section aria-labelledby="a11y-sec-texto" className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 id="a11y-sec-texto" className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
                    Tamaño de texto
                  </h3>
                  <span className="text-xs font-bold text-[#0284C7]">
                    {Math.round(Number(config.escalaTexto) || 100)}%
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cambiarEscala(-1)}
                    disabled={Number(config.escalaTexto) <= 100}
                    aria-label="Disminuir tamaño de texto"
                    className="px-4 py-2 rounded-xl border border-gray-200 bg-[#F8FAFC] hover:bg-gray-100 disabled:opacity-40 font-extrabold text-sm text-[#0F172A] cursor-pointer"
                  >
                    A−
                  </button>
                  <div className="flex-1 grid grid-cols-4 gap-1.5" role="group" aria-label="Seleccionar escala de texto">
                    {ESCALAS_TEXTO.map((item) => {
                      const seleccionado = Number(config.escalaTexto) === Number(item.valor);
                      return (
                        <button
                          key={item.valor}
                          type="button"
                          aria-pressed={seleccionado}
                          onClick={() =>
                            actualizar(
                              { escalaTexto: item.valor },
                              `Tamaño de texto ajustado a ${item.etiqueta}.`
                            )
                          }
                          className={`py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                            seleccionado
                              ? 'bg-[#0284C7] text-white border-[#0284C7]'
                              : 'bg-white text-gray-700 border-gray-200 hover:border-[#0284C7]'
                          }`}
                        >
                          {Math.round(item.valor)}%
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => cambiarEscala(1)}
                    disabled={Number(config.escalaTexto) >= 137.5}
                    aria-label="Aumentar tamaño de texto"
                    className="px-4 py-2 rounded-xl border border-gray-200 bg-[#F8FAFC] hover:bg-gray-100 disabled:opacity-40 font-extrabold text-sm text-[#0F172A] cursor-pointer"
                  >
                    A+
                  </button>
                </div>
              </section>

              {/* 3. VISIÓN Y CONTRASTE */}
              <section aria-labelledby="a11y-sec-vision" className="space-y-2.5">
                <h3 id="a11y-sec-vision" className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
                  Visión y contraste
                </h3>

                <InterruptorAccesibilidad
                  id="a11y-tema-oscuro"
                  icono={temaOscuro ? '🌙' : '☀️'}
                  titulo="Modo oscuro"
                  descripcion="Reduce el brillo de pantalla para descansar la vista."
                  activo={temaOscuro}
                  onChange={() => {
                    alternarTema();
                    anunciarLectores(temaOscuro ? 'Modo claro activado.' : 'Modo oscuro activado.');
                  }}
                />

                <InterruptorAccesibilidad
                  id="a11y-alto-contraste"
                  icono="🌗"
                  titulo="Alto contraste (WCAG AAA)"
                  descripcion="Aumenta el contraste de textos, bordes y botones."
                  activo={config.altoContraste}
                  onChange={(val) =>
                    actualizar(
                      { altoContraste: val },
                      val ? 'Modo alto contraste activado.' : 'Modo alto contraste desactivado.'
                    )
                  }
                />

                <div className="p-3 rounded-2xl border border-gray-200 bg-[#F8FAFC]">
                  <label htmlFor="a11y-select-daltonismo" className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    🎨 Filtro para daltonismo / color
                  </label>
                  <select
                    id="a11y-select-daltonismo"
                    value={config.filtroDaltonismo}
                    onChange={(e) =>
                      actualizar(
                        { filtroDaltonismo: e.target.value },
                        `Filtro de color cambiado a ${
                          FILTROS_DALTONISMO.find((f) => f.id === e.target.value)?.etiqueta || e.target.value
                        }.`
                      )
                    }
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 bg-white text-xs font-semibold text-[#0F172A]"
                  >
                    {FILTROS_DALTONISMO.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.etiqueta}
                      </option>
                    ))}
                  </select>
                </div>
              </section>

              {/* 4. LECTURA Y COGNICIÓN */}
              <section aria-labelledby="a11y-sec-lectura" className="space-y-2.5">
                <h3 id="a11y-sec-lectura" className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
                  Lectura y enfoque cognitivo
                </h3>

                <InterruptorAccesibilidad
                  id="a11y-fuente-dislexia"
                  icono="🔤"
                  titulo="Fuente legible para dislexia"
                  descripcion="Tipografía de trazos claros con mayor separación entre letras."
                  activo={config.fuenteDislexia}
                  onChange={(val) =>
                    actualizar(
                      { fuenteDislexia: val },
                      val ? 'Fuente para dislexia activada.' : 'Fuente estándar restaurada.'
                    )
                  }
                />

                <InterruptorAccesibilidad
                  id="a11y-espaciado"
                  icono="↔️"
                  titulo="Espaciado de texto ampliado"
                  descripcion="Aumenta el interlineado y la distancia entre palabras."
                  activo={config.espaciadoTexto}
                  onChange={(val) =>
                    actualizar(
                      { espaciadoTexto: val },
                      val ? 'Espaciado de texto ampliado activado.' : 'Espaciado de texto estándar restaurado.'
                    )
                  }
                />

                <InterruptorAccesibilidad
                  id="a11y-guia-lectura"
                  icono="📏"
                  titulo="Guía horizontal de lectura"
                  descripcion="Muestra una banda que sigue tu cursor o foco para mantener la línea."
                  activo={config.guiaLectura}
                  onChange={(val) =>
                    actualizar(
                      { guiaLectura: val },
                      val ? 'Guía de lectura activada.' : 'Guía de lectura desactivada.'
                    )
                  }
                />

                <InterruptorAccesibilidad
                  id="a11y-reducir-movimiento"
                  icono="⏸️"
                  titulo="Reducir movimiento y animaciones"
                  descripcion="Detiene animaciones, transiciones e ilustraciones en movimiento."
                  activo={config.reducirMovimiento}
                  onChange={(val) =>
                    actualizar(
                      { reducirMovimiento: val },
                      val ? 'Movimiento reducido activado.' : 'Animaciones restauradas.'
                    )
                  }
                />
              </section>

              {/* 5. NAVEGACIÓN Y MOTRICIDAD */}
              <section aria-labelledby="a11y-sec-navegacion" className="space-y-2.5">
                <h3 id="a11y-sec-navegacion" className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
                  Navegación y motricidad
                </h3>

                <InterruptorAccesibilidad
                  id="a11y-foco-mejorado"
                  icono="🎯"
                  titulo="Indicador de foco reforzado"
                  descripcion="Resalta claramente el elemento seleccionado al navegar con Tab."
                  activo={config.focoMejorado}
                  onChange={(val) =>
                    actualizar(
                      { focoMejorado: val },
                      val ? 'Indicador de foco reforzado activado.' : 'Indicador de foco estándar.'
                    )
                  }
                />

                <InterruptorAccesibilidad
                  id="a11y-resaltar-enlaces"
                  icono="🔗"
                  titulo="Resaltar enlaces y botones"
                  descripcion="Subraya todos los enlaces y delimita los controles interactivos."
                  activo={config.resaltarEnlaces}
                  onChange={(val) =>
                    actualizar(
                      { resaltarEnlaces: val },
                      val ? 'Resaltado de enlaces activado.' : 'Resaltado de enlaces desactivado.'
                    )
                  }
                />

                <InterruptorAccesibilidad
                  id="a11y-cursor-grande"
                  icono="🖱️"
                  titulo="Cursor grande de alto contraste"
                  descripcion="Aumenta el tamaño del puntero para localizarlo fácilmente."
                  activo={config.cursorGrande}
                  onChange={(val) =>
                    actualizar(
                      { cursorGrande: val },
                      val ? 'Cursor grande activado.' : 'Cursor estándar restaurado.'
                    )
                  }
                />
              </section>

              {/* 6. ASISTENCIA POR VOZ (LECTOR INTEGRADO) */}
              {soportaVoz() && (
                <section aria-labelledby="a11y-sec-voz" className="space-y-2.5">
                  <h3 id="a11y-sec-voz" className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
                    Lectura en voz alta (Español)
                  </h3>

                  <div className="p-3.5 rounded-2xl border border-gray-200 bg-[#F8FAFC] space-y-3">
                    <button
                      type="button"
                      onClick={leerContenidoPrincipal}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold text-white transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        leyendoVoz
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-[#0284C7] hover:bg-[#0369a1]'
                      }`}
                    >
                      <span aria-hidden="true">{leyendoVoz ? '⏹️' : '🔊'}</span>
                      {leyendoVoz ? 'Detener lectura en voz alta' : 'Leer pantalla (o texto seleccionado)'}
                    </button>

                    <div>
                      <span className="block text-[11px] font-bold text-gray-600 mb-1.5">
                        Velocidad de narración
                      </span>
                      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Velocidad de lectura en voz alta">
                        {[
                          { valor: 0.85, etiqueta: 'Lenta' },
                          { valor: 1, etiqueta: 'Normal' },
                          { valor: 1.2, etiqueta: 'Rápida' }
                        ].map((vel) => {
                          const activa = Number(config.velocidadVoz) === vel.valor;
                          return (
                            <button
                              key={vel.valor}
                              type="button"
                              aria-pressed={activa}
                              onClick={() =>
                                actualizar(
                                  { velocidadVoz: vel.valor },
                                  `Velocidad de voz ajustada a ${vel.etiqueta}.`
                                )
                              }
                              className={`py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                                activa
                                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                  : 'bg-white text-gray-700 border-gray-200 hover:border-[#0284C7]'
                              }`}
                            >
                              {vel.etiqueta}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <InterruptorAccesibilidad
                    id="a11y-narracion-auto"
                    icono="🗣️"
                    titulo="Narrar ejercicios automáticamente"
                    descripcion="Lee en voz alta cada ejercicio de tu pausa activa al iniciar o cambiar."
                    activo={config.narracionAutomatica}
                    onChange={(val) =>
                      actualizar(
                        { narracionAutomatica: val },
                        val
                          ? 'Narración automática de ejercicios activada.'
                          : 'Narración automática de ejercicios desactivada.'
                      )
                    }
                  />
                </section>
              )}

              {/* ATAJOS DE TECLADO */}
              <section aria-labelledby="a11y-sec-atajos" className="p-3.5 rounded-2xl bg-blue-50 border border-blue-100 text-xs text-blue-900">
                <h3 id="a11y-sec-atajos" className="font-extrabold mb-1.5">
                  ⌨️ Atajos de teclado útiles
                </h3>
                <ul className="space-y-1 text-[11px]">
                  <li>
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-blue-200 font-mono font-bold">Alt</kbd> +{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-blue-200 font-mono font-bold">A</kbd>: Abrir o cerrar este panel
                  </li>
                  <li>
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-blue-200 font-mono font-bold">Tab</kbd> /{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-blue-200 font-mono font-bold">Shift+Tab</kbd>: Moverte entre controles
                  </li>
                  <li>
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-blue-200 font-mono font-bold">Esc</kbd>: Cerrar paneles y ventanas flotantes
                  </li>
                </ul>
              </section>
            </div>

            {/* Pie del panel */}
            <div className="p-4 border-t border-gray-200 bg-[#F8FAFC] flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={restablecer}
                className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-100 text-xs font-bold text-[#0F172A] transition-colors cursor-pointer"
              >
                ↺ Restablecer todo
              </button>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369a1] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
