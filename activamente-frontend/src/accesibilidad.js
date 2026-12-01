import { useState, useEffect, useCallback } from 'react';

export const STORAGE_KEY_A11Y = 'activamente_accesibilidad_v1';

export const CONFIG_A11Y_POR_DEFECTO = {
  escalaTexto: 100, // 100, 112.5, 125, 137.5
  altoContraste: false,
  filtroDaltonismo: 'ninguno', // 'ninguno' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'escala-grises'
  fuenteDislexia: false,
  espaciadoTexto: false,
  reducirMovimiento: false,
  resaltarEnlaces: false,
  focoMejorado: false,
  guiaLectura: false,
  cursorGrande: false,
  velocidadVoz: 1, // 0.85 | 1 | 1.2
  narracionAutomatica: false
};

export const ESCALAS_TEXTO = [
  { valor: 100, etiqueta: 'Normal (100%)' },
  { valor: 112.5, etiqueta: 'Grande (112%)' },
  { valor: 125, etiqueta: 'Muy grande (125%)' },
  { valor: 137.5, etiqueta: 'Extra grande (138%)' }
];

export const FILTROS_DALTONISMO = [
  { id: 'ninguno', etiqueta: 'Sin filtro (Estándar)' },
  { id: 'protanopia', etiqueta: 'Protanopía (Rojo-Verde)' },
  { id: 'deuteranopia', etiqueta: 'Deuteranopía (Verde-Rojo)' },
  { id: 'tritanopia', etiqueta: 'Tritanopía (Azul-Amarillo)' },
  { id: 'escala-grises', etiqueta: 'Escala de grises' }
];

export const PERFILES_RAPIDOS = [
  {
    id: 'baja-vision',
    nombre: 'Baja visión',
    icono: '👁️',
    descripcion: 'Texto 125%, alto contraste, enlaces resaltados y foco visible.',
    cambios: {
      escalaTexto: 125,
      altoContraste: true,
      resaltarEnlaces: true,
      focoMejorado: true
    }
  },
  {
    id: 'dislexia',
    nombre: 'Lectura / Dislexia',
    icono: '📖',
    descripcion: 'Tipografía legible, espaciado ampliado y guía horizontal de lectura.',
    cambios: {
      fuenteDislexia: true,
      espaciadoTexto: true,
      guiaLectura: true
    }
  },
  {
    id: 'tdah',
    nombre: 'Enfoque / TDAH',
    icono: '🧠',
    descripcion: 'Reduce animaciones, activa guía de lectura y foco reforzado.',
    cambios: {
      reducirMovimiento: true,
      guiaLectura: true,
      focoMejorado: true
    }
  },
  {
    id: 'motor-teclado',
    nombre: 'Teclado / Motor',
    icono: '⌨️',
    descripcion: 'Foco de alto contraste, cursor grande y enlaces destacados.',
    cambios: {
      focoMejorado: true,
      cursorGrande: true,
      resaltarEnlaces: true
    }
  },
  {
    id: 'voz',
    nombre: 'Guía por voz',
    icono: '🔊',
    descripcion: 'Activa la narración automática de ejercicios en español.',
    cambios: {
      narracionAutomatica: true,
      focoMejorado: true
    }
  }
];

function detectarPreferenciaMovimientoSistema() {
  try {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  } catch {
    // Ignorar
  }
  return false;
}

export function obtenerConfigAccesibilidad() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_A11Y);
    if (!raw) {
      return {
        ...CONFIG_A11Y_POR_DEFECTO,
        reducirMovimiento: detectarPreferenciaMovimientoSistema()
      };
    }
    const parsed = JSON.parse(raw);
    return {
      ...CONFIG_A11Y_POR_DEFECTO,
      ...parsed
    };
  } catch {
    return { ...CONFIG_A11Y_POR_DEFECTO };
  }
}

export function aplicarAccesibilidadDOM(config) {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  const c = { ...CONFIG_A11Y_POR_DEFECTO, ...config };

  // Escala de texto global (afecta todas las unidades rem de Tailwind)
  const escala = Number(c.escalaTexto) || 100;
  html.style.fontSize = escala === 100 ? '' : `${escala}%`;

  // Clases booleanas
  html.classList.toggle('a11y-alto-contraste', Boolean(c.altoContraste));
  html.classList.toggle('a11y-fuente-dislexia', Boolean(c.fuenteDislexia));
  html.classList.toggle('a11y-espaciado-texto', Boolean(c.espaciadoTexto));
  html.classList.toggle('a11y-reducir-movimiento', Boolean(c.reducirMovimiento));
  html.classList.toggle('a11y-resaltar-enlaces', Boolean(c.resaltarEnlaces));
  html.classList.toggle('a11y-foco-mejorado', Boolean(c.focoMejorado));
  html.classList.toggle('a11y-cursor-grande', Boolean(c.cursorGrande));

  // Filtros de daltonismo
  html.classList.remove(
    'a11y-daltonismo-protanopia',
    'a11y-daltonismo-deuteranopia',
    'a11y-daltonismo-tritanopia',
    'a11y-daltonismo-escala-grises'
  );
  if (c.filtroDaltonismo && c.filtroDaltonismo !== 'ninguno') {
    html.classList.add(`a11y-daltonismo-${c.filtroDaltonismo}`);
  }
}

export function guardarAccesibilidad(nuevaConfig) {
  const combinada = { ...CONFIG_A11Y_POR_DEFECTO, ...nuevaConfig };
  try {
    localStorage.setItem(STORAGE_KEY_A11Y, JSON.stringify(combinada));
  } catch {
    // Ignorar errores de almacenamiento
  }
  aplicarAccesibilidadDOM(combinada);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('accesibilidadCambiada', { detail: combinada }));
  }
  return combinada;
}

export function restablecerAccesibilidad() {
  const limpia = { ...CONFIG_A11Y_POR_DEFECTO };
  try {
    localStorage.setItem(STORAGE_KEY_A11Y, JSON.stringify(limpia));
  } catch {
    // Ignorar
  }
  aplicarAccesibilidadDOM(limpia);
  detenerLecturaVoz();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('accesibilidadCambiada', { detail: limpia }));
  }
  anunciarLectores('Preferencias de accesibilidad restablecidas a valores predeterminados.');
  return limpia;
}

/**
 * Envía un anuncio a la región aria-live global para lectores de pantalla (NVDA, JAWS, VoiceOver, TalkBack).
 */
export function anunciarLectores(mensaje, prioridad = 'polite') {
  if (typeof window === 'undefined' || !mensaje) return;
  window.dispatchEvent(
    new CustomEvent('a11yAnunciar', {
      detail: { mensaje: String(mensaje), prioridad }
    })
  );
}

/**
 * Abre o alterna el panel flotante de accesibilidad desde cualquier componente.
 */
export function abrirPanelAccesibilidad(forzarEstado) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('a11yTogglePanel', {
      detail: typeof forzarEstado === 'boolean' ? forzarEstado : undefined
    })
  );
}

/**
 * Comprueba si el navegador soporta síntesis de voz (Web Speech API).
 */
export function soportaVoz() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function detenerLecturaVoz() {
  if (!soportaVoz()) return;
  try {
    window.speechSynthesis.cancel();
    window.dispatchEvent(new CustomEvent('a11yVozEstado', { detail: false }));
  } catch {
    // Ignorar
  }
}

export function leerEnVozAlta(texto, opciones = {}) {
  if (!soportaVoz() || !texto || !String(texto).trim()) return false;

  try {
    window.speechSynthesis.cancel();
    const config = obtenerConfigAccesibilidad();
    const limpio = String(texto)
      .replace(/[*_`#]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const utterance = new SpeechSynthesisUtterance(limpio);
    utterance.lang = 'es-MX';
    utterance.rate = Number(opciones.velocidad ?? config.velocidadVoz ?? 1);
    utterance.pitch = 1;

    const voces = window.speechSynthesis.getVoices();
    const vozEspanol =
      voces.find((v) => v.lang && v.lang.toLowerCase().startsWith('es-mx')) ||
      voces.find((v) => v.lang && v.lang.toLowerCase().startsWith('es-419')) ||
      voces.find((v) => v.lang && v.lang.toLowerCase().startsWith('es'));

    if (vozEspanol) {
      utterance.voice = vozEspanol;
    }

    utterance.onstart = () => {
      window.dispatchEvent(new CustomEvent('a11yVozEstado', { detail: true }));
      if (opciones.onStart) opciones.onStart();
    };
    utterance.onend = () => {
      window.dispatchEvent(new CustomEvent('a11yVozEstado', { detail: false }));
      if (opciones.onEnd) opciones.onEnd();
    };
    utterance.onerror = () => {
      window.dispatchEvent(new CustomEvent('a11yVozEstado', { detail: false }));
      if (opciones.onEnd) opciones.onEnd();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function contarAjustesActivos(config) {
  let count = 0;
  if (Number(config.escalaTexto) !== 100) count += 1;
  if (config.altoContraste) count += 1;
  if (config.filtroDaltonismo && config.filtroDaltonismo !== 'ninguno') count += 1;
  if (config.fuenteDislexia) count += 1;
  if (config.espaciadoTexto) count += 1;
  if (config.reducirMovimiento) count += 1;
  if (config.resaltarEnlaces) count += 1;
  if (config.focoMejorado) count += 1;
  if (config.guiaLectura) count += 1;
  if (config.cursorGrande) count += 1;
  if (config.narracionAutomatica) count += 1;
  return count;
}

export function useAccesibilidad() {
  const [config, setConfig] = useState(() => obtenerConfigAccesibilidad());
  const [leyendoVoz, setLeyendoVoz] = useState(false);

  useEffect(() => {
    aplicarAccesibilidadDOM(config);
  }, [config]);

  useEffect(() => {
    const handleCambio = (e) => {
      if (e.detail) {
        setConfig(e.detail);
      } else {
        setConfig(obtenerConfigAccesibilidad());
      }
    };

    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY_A11Y) {
        const nueva = obtenerConfigAccesibilidad();
        setConfig(nueva);
        aplicarAccesibilidadDOM(nueva);
      }
    };

    const handleVoz = (e) => {
      setLeyendoVoz(Boolean(e.detail));
    };

    window.addEventListener('accesibilidadCambiada', handleCambio);
    window.addEventListener('storage', handleStorage);
    window.addEventListener('a11yVozEstado', handleVoz);

    return () => {
      window.removeEventListener('accesibilidadCambiada', handleCambio);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('a11yVozEstado', handleVoz);
    };
  }, []);

  const actualizar = useCallback((parcial, anuncio) => {
    const actual = obtenerConfigAccesibilidad();
    const nueva = guardarAccesibilidad({ ...actual, ...parcial });
    setConfig(nueva);
    if (anuncio) {
      anunciarLectores(anuncio);
    }
    return nueva;
  }, []);

  const aplicarPerfil = useCallback((perfil) => {
    const nueva = guardarAccesibilidad({
      ...CONFIG_A11Y_POR_DEFECTO,
      ...perfil.cambios
    });
    setConfig(nueva);
    anunciarLectores(`Perfil de accesibilidad ${perfil.nombre} activado.`);
  }, []);

  const restablecer = useCallback(() => {
    const limpia = restablecerAccesibilidad();
    setConfig(limpia);
  }, []);

  return {
    config,
    actualizar,
    aplicarPerfil,
    restablecer,
    leyendoVoz,
    ajustesActivos: contarAjustesActivos(config)
  };
}
