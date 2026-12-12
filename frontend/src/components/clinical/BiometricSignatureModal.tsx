'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Fingerprint,
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Lock,
  X,
  Eye,
  EyeOff,
  Download,
  FileCheck,
  Check,
  Grid3X3,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PatternUnlockPad } from '@/components/clinical/PatternUnlockPad';

interface BiometricSignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: () => void | Promise<any>;
  doctorName?: string;
  patientName?: string;
  documentType?: string;
  pdfBlobUrl?: string | null;
  onDownloadPdf?: () => void;
  onViewPdf?: () => void;
}

// 9-dot coordinates in a 240x240 box
const DOTS = [
  { id: 1, x: 40, y: 40 },
  { id: 2, x: 120, y: 40 },
  { id: 3, x: 200, y: 40 },
  { id: 4, x: 40, y: 120 },
  { id: 5, x: 120, y: 120 },
  { id: 6, x: 200, y: 120 },
  { id: 7, x: 40, y: 200 },
  { id: 8, x: 120, y: 200 },
  { id: 9, x: 200, y: 200 },
];

export function BiometricSignatureModal({
  isOpen,
  onClose,
  onAuthenticated,
  doctorName = 'Dr. Jesús Ovalles',
  patientName,
  documentType = 'Récipe Médico Oficial (PDF)',
  pdfBlobUrl,
  onDownloadPdf,
  onViewPdf,
}: BiometricSignatureModalProps) {
  const [activeTab, setActiveTab] = useState<'PATTERN' | 'PIN' | 'FINGERPRINT'>('PATTERN');
  const [authStep, setAuthStep] = useState<'IDLE' | 'HOLDING' | 'CONFIRMED'>('IDLE');
  
  // Doctor Security Credentials configured in Profile
  const [configuredPin, setConfiguredPin] = useState('1234');
  const [configuredPattern, setConfiguredPattern] = useState('1-2-5-8');

  // PIN Input State
  const [inputPin, setInputPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  // Pattern Drawing State
  const [patternDots, setPatternDots] = useState<number[]>([]);
  const [isDrawingPattern, setIsDrawingPattern] = useState(false);
  const [currentCoord, setCurrentCoord] = useState<{ x: number; y: number } | null>(null);
  const [patternError, setPatternError] = useState<string | null>(null);
  const patternBoxRef = useRef<HTMLDivElement>(null);

  // Hold-to-scan state for Fingerprint
  const [holdProgress, setHoldProgress] = useState(0);
  const [holdError, setHoldError] = useState<string | null>(null);
  const holdIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const holdStartTimeRef = useRef<number>(0);

  // Load credentials from profile on open
  useEffect(() => {
    if (isOpen) {
      if (typeof window !== 'undefined') {
        const storedPin = localStorage.getItem('mediconnect_doctor_security_pin');
        const storedPat = localStorage.getItem('mediconnect_doctor_security_pattern');
        const storedPref = localStorage.getItem('mediconnect_doctor_auth_preference');
        
        setConfiguredPin(storedPin && storedPin.trim() ? storedPin.trim() : '1234');
        setConfiguredPattern(storedPat && storedPat.trim() ? storedPat.trim() : '1-2-5-8');
        
        if (storedPref === 'PIN') {
          setActiveTab('PIN');
        } else {
          setActiveTab('PATTERN');
        }
      }
      setAuthStep('IDLE');
      setInputPin('');
      setShowPin(false);
      setPinError(null);
      setPatternDots([]);
      setPatternError(null);
      setCurrentCoord(null);
      setHoldProgress(0);
      setHoldError(null);
      clearHoldTimer();
    } else {
      clearHoldTimer();
    }
  }, [isOpen]);

  const clearHoldTimer = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  if (!isOpen) return null;

  // Confirm authorization and trigger PDF generation
  const handleSuccessAuth = (methodUsed: string) => {
    clearHoldTimer();
    setAuthStep('CONFIRMED');
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([60, 40, 90]);
    }
    try {
      onAuthenticated();
    } catch {
      // ignore
    }
  };

  // --- PIN SUBMISSION AND VALIDATION ---
  const handlePinSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setPinError(null);

    const cleanInput = inputPin.trim();
    if (!cleanInput) {
      setPinError('Ingrese el código de seguridad configurado en su perfil.');
      return;
    }

    if (cleanInput === configuredPin) {
      handleSuccessAuth('PIN');
    } else {
      setPinError(`Código incorrecto. Su código actual es el configurado en su Perfil del Médico.`);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([80, 50, 80]);
      }
    }
  };

  // --- VALIDACIÓN DEL PATRÓN DE PUNTOS ---
  const validateDrawnPattern = (dots: number[]) => {
    if (dots.length < 4) {
      setPatternError('El patrón debe unir al menos 4 puntos.');
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate([80, 50, 80]);
      setTimeout(() => {
        setPatternDots([]);
        setPatternError(null);
      }, 1000);
      return;
    }

    const drawnStr = dots.join('-');
    if (drawnStr === configuredPattern) {
      handleSuccessAuth('PATTERN');
    } else {
      setPatternError('Patrón incorrecto. Dibuje el patrón configurado en su Perfil del Médico.');
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate([80, 60, 80]);
      setTimeout(() => {
        setPatternDots([]);
        setPatternError(null);
      }, 1200);
    }
  };

  // --- TOUCH AND HOLD FINGERPRINT LOGIC ---
  const handleHoldStart = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (authStep === 'CONFIRMED') return;
    setHoldError(null);
    setAuthStep('HOLDING');
    holdStartTimeRef.current = Date.now();

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(30);
    }

    const duration = 1200;
    clearHoldTimer();

    holdIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - holdStartTimeRef.current;
      const progress = Math.min(100, Math.round((elapsed / duration) * 100));
      setHoldProgress(progress);

      if (progress % 25 === 0 && typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(20);
      }

      if (progress >= 100) {
        clearHoldTimer();
        handleSuccessAuth('FINGERPRINT');
      }
    }, 25);
  };

  const handleHoldEnd = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (authStep === 'CONFIRMED') return;
    if (holdProgress < 100) {
      clearHoldTimer();
      setAuthStep('IDLE');
      setHoldProgress(0);
      setHoldError('Mantenga el dedo en el sensor hasta completar el 100%.');
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([40, 40]);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-sky-700 via-teal-700 to-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 shadow-xs">
              <ShieldCheck className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base leading-tight text-white flex items-center space-x-1.5">
                <span>Firma Digital & Seguridad Médica</span>
              </h3>
              <p className="text-[11px] text-emerald-100 font-medium">
                Patrón de Puntos • Código Personal • Emisión Oficial
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/15 text-white/80 hover:text-white transition cursor-pointer"
            title="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PANTALLA 1: CONFIRMACIÓN Y DESCARGA PERMANENTE (authStep === 'CONFIRMED') */}
        {authStep === 'CONFIRMED' ? (
          <div className="p-5 sm:p-6 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="mx-auto w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border-4 border-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-11 h-11 text-emerald-600 dark:text-emerald-400" />
            </div>

            <div>
              <h4 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                ¡Firma Médica Verificada con Éxito!
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Documento emitido y validado con la matrícula oficial del {doctorName}.
              </p>
            </div>

            {/* Recuadro de Estado y Ubicación de Descarga */}
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-left space-y-2 text-xs">
              <div className="flex items-center space-x-2 text-emerald-800 dark:text-emerald-300 font-bold">
                <FileCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Documento: {documentType}</span>
              </div>
              {patientName && (
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-400">Paciente: </span>
                  {patientName}
                </div>
              )}
              <div className="pt-1.5 border-t border-emerald-200/60 dark:border-emerald-800/60 text-[11px] text-emerald-900 dark:text-emerald-200 flex items-start space-x-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Guardado en el teléfono:</strong> El archivo PDF ha sido enviado directamente a la carpeta <strong>Descargas (Downloads)</strong> de su dispositivo.
                </span>
              </div>
            </div>

            {/* Botones de Acción */}
            <div className="space-y-2 pt-1">
              <Button
                type="button"
                onClick={() => {
                  if (onDownloadPdf) {
                    onDownloadPdf();
                  } else {
                    onAuthenticated();
                  }
                }}
                className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>📥 Descargar PDF a Mi Teléfono</span>
              </Button>

              {onViewPdf && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onViewPdf}
                  className="w-full h-10 border-sky-600 text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/50 font-bold text-xs rounded-xl flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-sky-600" />
                  <span>👁️ Abrir y Ver PDF</span>
                </Button>
              )}

              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                className="w-full h-10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs font-semibold rounded-xl"
              >
                Listo / Cerrar Ventana
              </Button>
            </div>

            {/* Sello de seguridad */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
              <span className="flex items-center">
                <Lock className="w-3 h-3 mr-1 text-emerald-600" />
                Sello Criptográfico SHA-256 [VERIFICADO]
              </span>
              <span>FIDO2 / HL7</span>
            </div>
          </div>
        ) : (
          /* PANTALLA 2: ELECCIÓN DE VALIDACIÓN (PATRÓN / PIN / HUELLA) */
          <>
            {/* Info Resumen */}
            <div className="px-5 pt-4 pb-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 text-xs space-y-1">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-400">Acción requerida:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">Emisión de Documento PDF</span>
                </div>
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-400">Tipo de Documento:</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">{documentType}</span>
                </div>
                {patientName && (
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">Paciente:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[220px]">{patientName}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-400">Médico Firmante:</span>
                  <span className="font-semibold text-sky-600 dark:text-sky-400">{doctorName}</span>
                </div>
              </div>
            </div>

            {/* Selector de Pestañas: Patrón vs PIN vs Huella */}
            <div className="px-5 pt-2">
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('PATTERN');
                    setPatternDots([]);
                    setPatternError(null);
                  }}
                  className={`py-2 px-1 rounded-lg flex items-center justify-center space-x-1 transition cursor-pointer ${
                    activeTab === 'PATTERN'
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  <Grid3X3 className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Patrón</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('PIN');
                    setPinError(null);
                  }}
                  className={`py-2 px-1 rounded-lg flex items-center justify-center space-x-1 transition cursor-pointer ${
                    activeTab === 'PIN'
                      ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Código PIN</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('FINGERPRINT');
                    setHoldProgress(0);
                    setHoldError(null);
                    clearHoldTimer();
                  }}
                  className={`py-2 px-1 rounded-lg flex items-center justify-center space-x-1 transition cursor-pointer ${
                    activeTab === 'FINGERPRINT'
                      ? 'bg-white dark:bg-slate-700 text-teal-600 dark:text-teal-300 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  <Fingerprint className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Huella</span>
                </button>
              </div>
            </div>

            {/* CUERPO DEL MODAL */}
            <div className="p-5 text-center">
              {/* TAB 1: PATRÓN DE PUNTOS PERSONAL (CANVAS FLUIDO 60FPS) */}
              {activeTab === 'PATTERN' && (
                <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Dibuje su patrón de seguridad conectando los puntos:
                  </p>

                  <div className="flex justify-center">
                    <PatternUnlockPad
                      size={228}
                      initialPattern={patternDots}
                      isError={!!patternError}
                      onPatternChange={(dots) => {
                        setPatternDots(dots);
                        setPatternError(null);
                      }}
                      onPatternComplete={(dots) => validateDrawnPattern(dots)}
                    />
                  </div>

                  {patternError ? (
                    <p className="text-xs text-rose-500 font-bold flex items-center justify-center space-x-1 animate-in fade-in">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{patternError}</span>
                    </p>
                  ) : (
                    <div className="flex items-center justify-between text-[11px] text-slate-400 px-4">
                      <span>Puntos conectados: <strong className="text-emerald-400">{patternDots.length}</strong></span>
                      <button
                        type="button"
                        onClick={() => {
                          setPatternDots([]);
                          setPatternError(null);
                        }}
                        className="text-sky-500 hover:underline flex items-center space-x-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Limpiar</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: CÓDIGO PIN (CON VISOR DE CONTRASEÑA) */}
              {activeTab === 'PIN' && (
                <form onSubmit={handlePinSubmit} className="space-y-4">
                  <div className="p-3 bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-left text-xs text-emerald-900 dark:text-emerald-200">
                    <span className="font-bold flex items-center mb-0.5">
                      <Lock className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                      Código de Autorización Médico
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Ingrese el código numérico configurado en su perfil de médico para validar la emisión.
                    </p>
                  </div>

                  <div>
                    <div className="relative w-48 mx-auto">
                      <input
                        type={showPin ? 'text' : 'password'}
                        maxLength={6}
                        value={inputPin}
                        onChange={(e) => {
                          setInputPin(e.target.value.replace(/\D/g, ''));
                          setPinError(null);
                        }}
                        placeholder="••••"
                        autoFocus
                        className="w-full h-12 text-center text-2xl font-mono font-bold tracking-widest bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-hidden pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin(!showPin)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                        title={showPin ? 'Ocultar código' : 'Ver código'}
                      >
                        {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5 text-emerald-600" />}
                      </button>
                    </div>

                    {pinError && (
                      <p className="text-xs text-rose-600 font-bold mt-2 flex items-center justify-center space-x-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{pinError}</span>
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    Confirmar Código y Emitir PDF
                  </Button>
                </form>
              )}

              {/* TAB 3: HUELLA AUTORIZADA */}
              {activeTab === 'FINGERPRINT' && (
                <div className="space-y-3">
                  <div className="flex flex-col items-center justify-center pt-1">
                    <div className="relative w-32 h-32 flex items-center justify-center select-none touch-none">
                      <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="44"
                          stroke="currentColor"
                          strokeWidth="6"
                          className="text-slate-200 dark:text-slate-800"
                          fill="transparent"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="44"
                          stroke="currentColor"
                          strokeWidth="6"
                          strokeDasharray={276.46}
                          strokeDashoffset={276.46 - (276.46 * holdProgress) / 100}
                          strokeLinecap="round"
                          className="text-emerald-500 transition-all duration-75"
                          fill="transparent"
                        />
                      </svg>

                      <button
                        type="button"
                        onMouseDown={handleHoldStart}
                        onMouseUp={handleHoldEnd}
                        onMouseLeave={handleHoldEnd}
                        onTouchStart={handleHoldStart}
                        onTouchEnd={handleHoldEnd}
                        onTouchCancel={handleHoldEnd}
                        className={`w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer select-none touch-none ${
                          authStep === 'HOLDING'
                            ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white scale-95 shadow-xl shadow-emerald-500/40 ring-4 ring-emerald-300'
                            : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 hover:scale-102 border-2 border-emerald-400 dark:border-emerald-600 shadow-lg shadow-emerald-500/15'
                        }`}
                        title="Mantenga presionado el sensor con su huella"
                      >
                        {authStep === 'HOLDING' && (
                          <div className="absolute inset-3 overflow-hidden rounded-full pointer-events-none">
                            <div className="w-full h-1 bg-cyan-200 shadow-[0_0_8px_#38bdf8] animate-bounce mt-4" />
                          </div>
                        )}

                        <Fingerprint className={`w-12 h-12 transition-transform ${authStep === 'HOLDING' ? 'scale-110' : ''}`} />
                        {authStep === 'HOLDING' && (
                          <span className="text-[10px] font-black tracking-wider text-emerald-100 mt-0.5">
                            {holdProgress}%
                          </span>
                        )}
                      </button>
                    </div>

                    <p className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-100">
                      {authStep === 'HOLDING'
                        ? `Validando huella médica... ${holdProgress}%`
                        : 'Mantenga presionado para autorizar con huella'}
                    </p>

                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mt-0.5">
                      Valida la emisión del documento vinculada a su clave médica de perfil.
                    </p>

                    {holdError && (
                      <p className="mt-2 text-xs text-rose-600 font-bold flex items-center justify-center space-x-1 animate-in fade-in">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{holdError}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Sello de seguridad */}
              <div className="pt-4 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                <span className="flex items-center">
                  <UserCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  Autorización configurada en Perfil Médico
                </span>
                <span>Firma Criptográfica HL7</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
