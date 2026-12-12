'use client';

import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Smartphone,
  Phone,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  X,
  Share2,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PatientPortalAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: {
    id: string;
    identificationNumber: string;
    phone?: string;
    user?: {
      firstName?: string;
      lastName?: string;
      email?: string;
    };
  } | null;
}

export function PatientPortalAccessModal({
  isOpen,
  onClose,
  patient,
}: PatientPortalAccessModalProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const patientName = patient
    ? `${patient.user?.firstName || ''} ${patient.user?.lastName || ''}`.trim()
    : 'Paciente';

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const accessUrl = patient
    ? `${origin}/paciente-login?doc=${encodeURIComponent(patient.identificationNumber)}`
    : `${origin}/paciente-login`;

  useEffect(() => {
    if (isOpen && patient) {
      QRCode.toDataURL(accessUrl, {
        width: 320,
        margin: 2,
        color: {
          dark: '#0369A1', // Sky-700
          light: '#FFFFFF',
        },
      })
        .then(setQrCodeUrl)
        .catch((err) => console.error('Error generating QR code:', err));
    }
  }, [isOpen, accessUrl, patient]);

  if (!isOpen || !patient) return null;

  const phoneClean = (patient.phone || '').replace(/\D/g, '');

  const whatsAppMessage = `Hola ${patient.user?.firstName || 'Estimado/a'}, le escribe la Dra. Elena Martínez Sola desde el consultorio Médico al Día.\n\nLe comparto su enlace de acceso directo para ingresar a su Portal del Paciente:\n👉 ${accessUrl}\n\nDesde su portal podrá consultar:\n• Sus récipes médicos y reposos oficiales con firma digital\n• Sus citas programadas y sala de espera\n• Sus estudios de Rayos X y Tomografías\n• Registrar pagos de consultas\n\nSu Documento de Identidad registrado es: ${patient.identificationNumber}\n\nQuedamos a su disposición.`;

  const handleOpenWhatsApp = () => {
    const url = `https://wa.me/${phoneClean}?text=${encodeURIComponent(whatsAppMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(accessUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-sky-700 via-teal-700 to-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-white/15 backdrop-blur-xs rounded-xl border border-white/20">
              <QrCode className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight text-white">Acceso al Portal del Paciente</h3>
              <p className="text-[11px] text-emerald-100">Código QR y Envío directo por WhatsApp</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 text-center">
          {/* Patient Card Info */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-left space-y-1">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Paciente:</span>
              <strong className="text-slate-900 dark:text-white">{patientName}</strong>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Doc. Identidad:</span>
              <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                {patient.identificationNumber}
              </span>
            </div>
            {patient.phone && (
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">Teléfono WhatsApp:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{patient.phone}</span>
              </div>
            )}
          </div>

          {/* QR Code Container */}
          <div className="flex flex-col items-center justify-center p-4 bg-white dark:bg-slate-800 rounded-2xl border-2 border-dashed border-sky-300 dark:border-sky-700 shadow-sm">
            {qrCodeUrl ? (
              <div className="relative">
                <img
                  src={qrCodeUrl}
                  alt="Código QR de Acceso al Portal"
                  className="w-56 h-56 rounded-xl shadow-xs"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="p-1.5 bg-white rounded-lg shadow-md border border-sky-200">
                    <ShieldCheck className="w-6 h-6 text-sky-600" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-56 h-56 flex items-center justify-center text-slate-400 text-xs">
                Generando código QR...
              </div>
            )}
            <p className="mt-3 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center">
              <Smartphone className="w-4 h-4 mr-1 text-sky-600" />
              Escanee con la cámara del teléfono
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center max-w-xs mt-0.5">
              El paciente apunta con su cámara para abrir su portal al instante sin necesidad de descargar apps.
            </p>
          </div>

          {/* Action Buttons: WhatsApp & Copy */}
          <div className="space-y-2 pt-1">
            {patient.phone ? (
              <Button
                type="button"
                onClick={handleOpenWhatsApp}
                className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/25 flex items-center justify-center space-x-2 transition"
              >
                <Phone className="w-4 h-4" />
                <span>Enviar Acceso al WhatsApp del Paciente</span>
                <ExternalLink className="w-3.5 h-3.5 ml-1" />
              </Button>
            ) : (
              <p className="text-xs text-amber-600 font-medium">
                ⚠️ Este paciente no tiene teléfono registrado para WhatsApp. Utilice el código QR o copie el enlace.
              </p>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={handleCopyLink}
              className="w-full h-10 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center space-x-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? '¡Enlace Copiado al Portapapeles!' : 'Copiar Enlace Directo'}</span>
            </Button>
          </div>

          {/* Security note */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center">
              <Lock className="w-3 h-3 mr-1 text-sky-600" />
              Acceso Seguro SSL / TLS
            </span>
            <span>Plataforma Médico al Día</span>
          </div>
        </div>
      </div>
    </div>
  );
}
