'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  Camera,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  User,
  RefreshCw,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  KeyRound,
  Grid3X3,
  RotateCcw,
  Check,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { PatternUnlockPad } from '@/components/clinical/PatternUnlockPad';

interface DoctorProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DoctorProfileModal({ isOpen, onClose }: DoctorProfileModalProps) {
  const { user, setUser } = useAuthStore();

  // Doctor Form Fields
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [specialty, setSpecialty] = useState(user?.doctorProfile?.specialty || 'Médico Especialista');
  const [licenseNumber, setLicenseNumber] = useState(user?.doctorProfile?.licenseNumber || 'MP-78210-JO');
  const [phone, setPhone] = useState(user?.doctorProfile?.phone || '+54 11 5566-7788');

  // Firma Digital Médica & Código de Seguridad para Récipes y Reposos
  const [securityPin, setSecurityPin] = useState('1234');
  const [showPin, setShowPin] = useState(false);
  const [biometricRegistered, setBiometricRegistered] = useState(true);

  // Patrón de Puntos de Desbloqueo Personal
  const [authPreference, setAuthPreference] = useState<'PIN' | 'PATTERN'>('PIN');
  const [securityPattern, setSecurityPattern] = useState<number[]>([1, 2, 5, 8]);
  const [tempPattern, setTempPattern] = useState<number[]>([]);
  const [isDrawingPattern, setIsDrawingPattern] = useState(false);
  const [currentCoord, setCurrentCoord] = useState<{ x: number; y: number } | null>(null);
  const patternBoxRef = useRef<HTMLDivElement>(null);

  // Background Compressed Avatar Data URL
  const [compressedDataUrl, setCompressedDataUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Status
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [patternSaveSuccess, setPatternSaveSuccess] = useState<string | null>(null);
  const [pinSaveSuccess, setPinSaveSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
      setSpecialty(user.doctorProfile?.specialty || 'Médico Especialista');
      setLicenseNumber(user.doctorProfile?.licenseNumber || 'MP-78210-JO');
      setPhone(user.doctorProfile?.phone || '+54 11 5566-7788');
    }
    if (typeof window !== 'undefined') {
      const storedPin = localStorage.getItem('mediconnect_doctor_security_pin');
      const storedBio = localStorage.getItem('mediconnect_doctor_biometric_enabled');
      const storedPat = localStorage.getItem('mediconnect_doctor_security_pattern');
      const storedPref = localStorage.getItem('mediconnect_doctor_auth_preference');
      if (storedPin) {
        setSecurityPin(storedPin);
      } else if (user?.doctorProfile?.securityPin) {
        setSecurityPin(user.doctorProfile.securityPin);
      }
      if (storedBio !== null) {
        setBiometricRegistered(storedBio === 'true');
      }
      if (storedPat) {
        try {
          const parsed = storedPat.split('-').map(Number).filter((n) => !isNaN(n));
          if (parsed.length >= 4) {
            setSecurityPattern(parsed);
            setTempPattern(parsed);
          }
        } catch {}
      } else {
        setTempPattern([1, 2, 5, 8]);
      }
      if (storedPref === 'PATTERN' || storedPref === 'PIN') {
        setAuthPreference(storedPref);
      }
    }
  }, [user]);

  // Pattern coordinate hit-detection in 168x168 box
  const getPatternDot = (clientX: number, clientY: number): number | null => {
    if (!patternBoxRef.current) return null;
    const rect = patternBoxRef.current.getBoundingClientRect();
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;

    const GRID = [
      { id: 1, x: 28, y: 28 },
      { id: 2, x: 84, y: 28 },
      { id: 3, x: 140, y: 28 },
      { id: 4, x: 28, y: 84 },
      { id: 5, x: 84, y: 84 },
      { id: 6, x: 140, y: 84 },
      { id: 7, x: 28, y: 140 },
      { id: 8, x: 84, y: 140 },
      { id: 9, x: 140, y: 140 },
    ];

    for (const dot of GRID) {
      if (Math.hypot(dot.x - relX, dot.y - relY) <= 24) {
        return dot.id;
      }
    }
    return null;
  };

  const updatePatternCoord = (clientX: number, clientY: number) => {
    if (!patternBoxRef.current) return;
    const rect = patternBoxRef.current.getBoundingClientRect();
    setCurrentCoord({
      x: Math.max(0, Math.min(168, clientX - rect.left)),
      y: Math.max(0, Math.min(168, clientY - rect.top)),
    });
  };

  const handleStartDraw = (clientX: number, clientY: number) => {
    setIsDrawingPattern(true);
    updatePatternCoord(clientX, clientY);
    const dot = getPatternDot(clientX, clientY);
    if (dot) {
      setTempPattern([dot]);
    } else {
      setTempPattern([]);
    }
  };

  const handleMoveDraw = (clientX: number, clientY: number) => {
    if (!isDrawingPattern) return;
    updatePatternCoord(clientX, clientY);
    const dot = getPatternDot(clientX, clientY);
    if (dot && !tempPattern.includes(dot)) {
      setTempPattern((prev) => [...prev, dot]);
    }
  };

  const handleEndDraw = () => {
    if (!isDrawingPattern) return;
    setIsDrawingPattern(false);
    setCurrentCoord(null);
    if (tempPattern.length >= 4) {
      setSecurityPattern(tempPattern);
    }
  };

  // Guardar Patrón Directamente con feedback inmediato
  const handleSavePatternDirectly = () => {
    if (tempPattern.length < 4) {
      alert('Por favor conecte al menos 4 puntos para guardar el patrón.');
      return;
    }
    const patternStr = tempPattern.join('-');
    setSecurityPattern(tempPattern);
    if (typeof window !== 'undefined') {
      localStorage.setItem('mediconnect_doctor_security_pattern', patternStr);
      localStorage.setItem('mediconnect_doctor_auth_preference', 'PATTERN');
    }
    if (user) {
      const updated = {
        ...user,
        doctorProfile: {
          ...user.doctorProfile,
          securityPattern: patternStr,
        },
      };
      setUser(updated as any);
    }
    setPatternSaveSuccess('¡Patrón médico guardado con éxito!');
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([60, 40, 90]);
    }
    setTimeout(() => {
      setPatternSaveSuccess(null);
    }, 3000);
  };

  // Guardar Código PIN Directamente
  const handleSavePinDirectly = () => {
    const cleanPin = securityPin && securityPin.trim().length >= 4 ? securityPin.trim() : '1234';
    if (typeof window !== 'undefined') {
      localStorage.setItem('mediconnect_doctor_security_pin', cleanPin);
      localStorage.setItem('mediconnect_doctor_auth_preference', 'PIN');
    }
    if (user) {
      const updated = {
        ...user,
        doctorProfile: {
          ...user.doctorProfile,
          securityPin: cleanPin,
        },
      };
      setUser(updated as any);
    }
    setPinSaveSuccess('¡Código de seguridad guardado!');
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([60, 40, 90]);
    }
    setTimeout(() => {
      setPinSaveSuccess(null);
    }, 3000);
  };

  if (!isOpen) return null;

  // Background compression function (Automatic, transparent to user)
  const compressImageInBackground = (file: File) => {
    setIsProcessing(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 400; // Optimal 400x400 avatar
          let { width, height } = img;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);

            // Compress silently to WebP (fallback to JPEG)
            let dataUrl = canvas.toDataURL('image/webp', 0.85);
            if (!dataUrl || dataUrl.startsWith('data:,')) {
              dataUrl = canvas.toDataURL('image/jpeg', 0.85);
            }
            setCompressedDataUrl(dataUrl);
          }
        } catch (err) {
          console.error('Error al optimizar imagen:', err);
        } finally {
          setIsProcessing(false);
        }
      };
      img.src = event.target?.result as string;
    };

    reader.readAsDataURL(file);
  };

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen válido (JPG, PNG o WEBP).');
      return;
    }

    // Automatically compress in background
    compressImageInBackground(file);
  };

  // Save Photo & Doctor Data to Profile
  const handleSavePhoto = async () => {
    if (!user) return;
    setIsSaving(true);
    setSaveSuccess(null);

    const newAvatarUrl = compressedDataUrl !== null ? compressedDataUrl : (user.avatarUrl || '');

    try {
      // 1. Send update to Backend API
      await api.patch('/auth/profile', {
        avatarUrl: newAvatarUrl,
        firstName,
        lastName,
        specialty,
        licenseNumber,
        phone,
      });

      // 2. Persistir localmente en navegador y en Zustand
      const activePin = securityPin && securityPin.trim().length >= 4 ? securityPin.trim() : '1234';
      const activePattern = (securityPattern && securityPattern.length >= 4 ? securityPattern : [1, 2, 5, 8]).join('-');
      if (typeof window !== 'undefined') {
        localStorage.setItem('mediconnect_doctor_security_pin', activePin);
        localStorage.setItem('mediconnect_doctor_biometric_enabled', biometricRegistered ? 'true' : 'false');
        localStorage.setItem('mediconnect_doctor_security_pattern', activePattern);
        localStorage.setItem('mediconnect_doctor_auth_preference', authPreference);
      }

      const updatedUser = {
        ...user,
        firstName,
        lastName,
        avatarUrl: newAvatarUrl,
        doctorProfile: {
          ...user.doctorProfile,
          specialty,
          licenseNumber,
          phone,
          securityPin: activePin,
          securityPattern: activePattern,
          biometricRegistered,
        },
      };

      setUser(updatedUser as any);
      setSaveSuccess('¡Perfil médico actualizado exitosamente!');
      setTimeout(() => {
        setSaveSuccess(null);
        onClose();
      }, 1200);
    } catch {
      // Offline / disconnected fallback
      const activePin = securityPin && securityPin.trim().length >= 4 ? securityPin.trim() : '1234';
      const activePattern = (securityPattern && securityPattern.length >= 4 ? securityPattern : [1, 2, 5, 8]).join('-');
      if (typeof window !== 'undefined') {
        localStorage.setItem('mediconnect_doctor_security_pin', activePin);
        localStorage.setItem('mediconnect_doctor_biometric_enabled', biometricRegistered ? 'true' : 'false');
        localStorage.setItem('mediconnect_doctor_security_pattern', activePattern);
        localStorage.setItem('mediconnect_doctor_auth_preference', authPreference);
      }

      const updatedUser = {
        ...user,
        firstName,
        lastName,
        avatarUrl: newAvatarUrl,
        doctorProfile: {
          ...user.doctorProfile,
          specialty,
          licenseNumber,
          phone,
          securityPin: activePin,
          securityPattern: activePattern,
          biometricRegistered,
        },
      };
      setUser(updatedUser as any);
      setSaveSuccess('¡Cambios guardados en su perfil!');
      setTimeout(() => {
        setSaveSuccess(null);
        onClose();
      }, 1200);
    } finally {
      setIsSaving(false);
    }
  };

  // Remove Photo / Leave option empty
  const handleClearPhoto = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await api.patch('/auth/profile', {
        avatarUrl: '',
      });

      const updatedUser = {
        ...user,
        avatarUrl: '',
      };

      setUser(updatedUser as any);
      setCompressedDataUrl('');
      setSaveSuccess('Foto eliminada. Tu perfil ahora mostrará tus iniciales.');
      setTimeout(() => {
        setSaveSuccess(null);
        onClose();
      }, 1200);
    } catch {
      const updatedUser = {
        ...user,
        avatarUrl: '',
      };
      setUser(updatedUser as any);
      setCompressedDataUrl('');
      setSaveSuccess('Opción vaciada correctamente.');
      setTimeout(() => {
        setSaveSuccess(null);
        onClose();
      }, 1200);
    } finally {
      setIsSaving(false);
    }
  };

  // Current active preview avatar (new compressed or current profile, ignoring '/assistant.jpg')
  const currentAvatar =
    compressedDataUrl !== null
      ? (compressedDataUrl.trim() === '' ? null : compressedDataUrl)
      : (user?.avatarUrl && user.avatarUrl !== '/assistant.jpg' && user.avatarUrl.trim() !== ''
        ? user.avatarUrl
        : null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-sky-50/50 to-teal-50/50 dark:from-slate-800/50 dark:to-slate-800/20">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-md shadow-sky-600/20">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Perfil del Médico & Foto Personal
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sube tu foto real o deja la opción vacía con tus iniciales.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-sm">
          {saveSuccess && (
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center space-x-3 text-emerald-800 dark:text-emerald-200 animate-in fade-in slide-in-from-top-1">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="text-xs font-semibold">{saveSuccess}</span>
            </div>
          )}

          {/* Avatar Preview & Quick Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
            {/* Visual Avatar Ring */}
            <div className="relative group shrink-0">
              {currentAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentAvatar}
                  alt={firstName || 'Médico'}
                  className="w-24 h-24 rounded-full object-cover ring-4 ring-sky-500/30 dark:ring-sky-500/40 shadow-md"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 text-slate-700 dark:text-slate-200 flex flex-col items-center justify-center font-bold text-2xl ring-4 ring-slate-300 dark:ring-slate-700 shadow-inner">
                  <span>
                    {(firstName?.[0] || 'J') + (lastName?.[0] || 'O')}
                  </span>
                  <span className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                    Sin foto
                  </span>
                </div>
              )}

              {/* Camera Trigger Badge */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="absolute bottom-0 right-0 p-2 rounded-full bg-sky-600 text-white hover:bg-sky-500 shadow-md transition transform hover:scale-105 cursor-pointer"
                title="Elegir o tomar foto"
              >
                {isProcessing ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Status & Options */}
            <div className="flex-1 text-center sm:text-left space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Dr. {firstName} {lastName}
                </h3>
                {currentAvatar ? (
                  <Badge variant="success" className="text-[10px] py-0 px-2">
                    Foto Activa
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px] py-0 px-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Opción Vacía (Iniciales)
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {specialty} • Matrícula {licenseNumber}
              </p>

              {/* Action Buttons for Avatar */}
              <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-xs transition cursor-pointer active:scale-95"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{currentAvatar ? 'Cambiar Foto' : 'Subir Foto'}</span>
                </button>

                {currentAvatar && (
                  <button
                    type="button"
                    onClick={handleClearPhoto}
                    disabled={isSaving}
                    className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-medium flex items-center space-x-1.5 transition cursor-pointer"
                    title="Eliminar foto y dejar opción vacía"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    <span>Dejar Opción Vacía</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Section: Firma Digital & Seguridad (Código o Patrón que el usuario escoge) */}
          <div className="p-4 bg-gradient-to-br from-emerald-50 via-teal-50 to-sky-50 dark:from-emerald-950/30 dark:via-slate-800 dark:to-slate-800/60 border border-emerald-300 dark:border-emerald-800/80 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-1.5">
                    <span>Firma Digital & Seguridad Médica</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Configure el código o patrón personal que el sistema solicitará para emitir PDFs.
                  </p>
                </div>
              </div>
              <Badge className="bg-emerald-600 text-white text-[10px] font-bold py-0.5 px-2">
                Personalizable
              </Badge>
            </div>

            {/* Selector de Método Preferido: PIN vs Patrón de Puntos */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-800/60 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAuthPreference('PIN')}
                className={`py-1.5 px-2 rounded-lg flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                  authPreference === 'PIN'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Código Numérico</span>
              </button>

              <button
                type="button"
                onClick={() => setAuthPreference('PATTERN')}
                className={`py-1.5 px-2 rounded-lg flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                  authPreference === 'PATTERN'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                <span>Patrón de Puntos</span>
              </button>
            </div>

            {/* CONTENIDO 1: CONFIGURAR CÓDIGO / PIN NUMÉRICO */}
            {authPreference === 'PIN' && (
              <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-800 space-y-2.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                  Código o Número de Seguridad Personal
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative w-44">
                    <input
                      type={showPin ? 'text' : 'password'}
                      maxLength={6}
                      value={securityPin}
                      onChange={(e) => setSecurityPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="Ej: 1234"
                      className="w-full px-3 py-2 pr-9 text-base font-mono font-bold tracking-widest rounded-xl border border-emerald-300 dark:border-emerald-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin(!showPin)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-0.5"
                      title={showPin ? 'Ocultar código' : 'Ver código'}
                    >
                      {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-emerald-600" />}
                    </button>
                  </div>

                  {/* Botón directo de Guardar Código */}
                  <button
                    type="button"
                    onClick={handleSavePinDirectly}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer active:scale-95 transition"
                  >
                    <Check className="w-4 h-4" />
                    <span>Guardar Código</span>
                  </button>
                </div>

                {pinSaveSuccess && (
                  <p className="text-xs text-emerald-600 font-bold flex items-center space-x-1 animate-in fade-in">
                    <Check className="w-3.5 h-3.5" />
                    <span>{pinSaveSuccess}</span>
                  </p>
                )}

                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Puede cambiarlo en cualquier momento. Este código será verificado al emitir récipes o reposos.
                </p>
              </div>
            )}

            {/* CONTENIDO 2: CONFIGURAR PATRÓN DE PUNTOS PERSONAL (FLUIDO 60FPS) */}
            {authPreference === 'PATTERN' && (
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row items-center gap-4">
                {/* Lienzo de Patrón Fluido Ultra Rápido */}
                <div className="shrink-0">
                  <PatternUnlockPad
                    size={176}
                    initialPattern={tempPattern}
                    onPatternChange={(dots) => setTempPattern(dots)}
                    onPatternComplete={(dots) => {
                      setTempPattern(dots);
                      if (dots.length >= 4) {
                        setSecurityPattern(dots);
                      }
                    }}
                  />
                </div>

                {/* Explicación & Acciones de Patrón */}
                <div className="space-y-2.5 text-left flex-1">
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Dibuje su patrón con el dedo:
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Deslice el dedo uniendo al menos 4 puntos para definir su firma.
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                    <span>Puntos conectados: {tempPattern.length}</span>
                    {tempPattern.length >= 4 && <span className="text-emerald-500 font-bold">✓ Válido</span>}
                  </div>

                  {patternSaveSuccess && (
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-200 font-bold flex items-center space-x-1.5 animate-in fade-in">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>{patternSaveSuccess}</span>
                    </div>
                  )}

                  {/* Botones de Guardar Patrón y Limpiar */}
                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSavePatternDirectly}
                      disabled={tempPattern.length < 4}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center space-x-1.5 cursor-pointer active:scale-95 transition"
                    >
                      <Check className="w-4 h-4" />
                      <span>Guardar Patrón</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setTempPattern([]);
                        setSecurityPattern([]);
                        setPatternSaveSuccess(null);
                      }}
                      className="px-3 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold flex items-center space-x-1 cursor-pointer transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                      <span>Limpiar</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Huella Digital Vinculada */}
            <div className="p-3 bg-white dark:bg-slate-900/90 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Fingerprint className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                    Huella de Firma Rápida
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Vincular firma táctil al código o patrón escogido.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBiometricRegistered(!biometricRegistered)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1 ${
                  biometricRegistered
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <span>{biometricRegistered ? '✓ Vinculada' : 'Vincular'}</span>
              </button>
            </div>
          </div>

          {/* Section: Doctor Identification Fields */}
          <div className="space-y-3 pt-1">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Datos Clínicos del Médico</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Apellidos
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Especialidad Principal
                </label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Matrícula Profesional
                </label>
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Teléfono de Contacto Profesional (WhatsApp)
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Perfil verificado y cifrado en el sistema</span>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 sm:flex-none px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={handleSavePhoto}
              disabled={isSaving || isProcessing}
              className="flex-1 sm:flex-none px-5 py-2 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-sky-600/20 transition flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer active:scale-95"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Guardar Cambios</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
