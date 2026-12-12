'use client';

import React, { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  RefreshCw,
  Maximize2,
  FileText,
  Calendar,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface DicomViewerProps {
  imageUrl: string;
  patientName?: string;
  patientId?: string;
  modality?: string;
  studyDate?: string;
  studyTitle?: string;
  radiologistNotes?: string;
  dicomMetadata?: {
    seriesInstanceUID?: string;
    sequence?: string;
    sliceThickness?: string;
    patientOrientation?: string;
    kvp?: number;
    windowWidth?: number;
    windowCenter?: number;
  };
}

export function MedicalDicomViewer({
  imageUrl,
  patientName = 'Gómez Herrera, Carlos',
  patientId = '34.890.120',
  modality = 'Radiografía (Rayos X)',
  studyDate = '2026-11-10',
  studyTitle = 'Tórax Frente y Perfil',
  radiologistNotes,
}: DicomViewerProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const handleRotate = () => setRotation((r) => (r + 90) % 360);
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
  };

  return (
    <div className="flex flex-col bg-slate-950 text-slate-100 rounded-xl overflow-hidden border border-slate-800 shadow-xl transition-all">
      {/* Barra Superior Ligera de Controles */}
      <div className="bg-slate-900/90 border-b border-slate-800 p-2.5 px-4 flex items-center justify-between gap-3 text-xs flex-wrap">
        {/* Info Estudio */}
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-sky-300 border-sky-800 bg-sky-950/40 text-[11px] font-medium">
            {modality}
          </Badge>
          <span className="font-semibold text-white">{studyTitle}</span>
          <span className="text-slate-500 hidden sm:inline">•</span>
          <span className="text-slate-400 text-[11px] hidden sm:inline flex items-center">
            <Calendar className="w-3 h-3 mr-1" /> {studyDate}
          </span>
        </div>

        {/* Botones de visualización rápida */}
        <div className="flex items-center space-x-1.5">
          <Button
            size="sm"
            variant="ghost"
            onClick={handleZoomIn}
            className="text-slate-300 hover:text-white hover:bg-slate-800 h-8 px-2 text-xs"
            title="Acercar imagen"
          >
            <ZoomIn className="h-3.5 w-3.5 mr-1 text-sky-400" /> Acercar
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={handleZoomOut}
            className="text-slate-300 hover:text-white hover:bg-slate-800 h-8 px-2 text-xs"
            title="Alejar imagen"
          >
            <ZoomOut className="h-3.5 w-3.5 mr-1 text-sky-400" /> Alejar
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={handleRotate}
            className="text-slate-300 hover:text-white hover:bg-slate-800 h-8 px-2 text-xs"
            title="Girar 90°"
          >
            <RotateCw className="h-3.5 w-3.5 mr-1" /> Girar ({rotation}°)
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={handleReset}
            className="text-slate-400 hover:text-white h-8 px-2 text-xs"
            title="Restablecer tamaño original"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1" /> 100%
          </Button>
        </div>
      </div>

      {/* Área del Visor de Imagen */}
      <div className="relative bg-black flex items-center justify-center overflow-hidden p-4 select-none min-h-[420px] max-h-[580px]">
        {/* Paciente Overlay */}
        <div className="absolute top-3 left-4 z-10 pointer-events-none font-mono text-[11px] text-amber-400/80 drop-shadow">
          <p className="font-bold text-white text-xs">{patientName}</p>
          <p>Doc. Identidad: {patientId}</p>
        </div>

        {/* Indicador de zoom */}
        <div className="absolute bottom-3 right-4 z-10 pointer-events-none font-mono text-[11px] text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded">
          Escala: {Math.round(zoom * 100)}%
        </div>

        {/* Imagen Médica Optimizada */}
        <div
          className="transition-transform duration-150 ease-out flex items-center justify-center max-w-full"
          style={{
            transform: `scale(${zoom}) rotate(${rotation}deg)`,
            transformOrigin: 'center center',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={studyTitle}
            loading="lazy"
            onLoad={() => setLoading(false)}
            className="max-h-[440px] w-auto object-contain rounded-xs shadow-2xl"
          />
        </div>
      </div>

      {/* Informe Radiológico Adjunto */}
      {radiologistNotes && (
        <div className="bg-slate-900 border-t border-slate-800 p-3.5 px-4 text-xs flex items-start space-x-3">
          <FileText className="h-4 w-4 text-sky-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <span className="font-bold text-slate-200">Informe Radiológico / Diagnóstico:</span>
            <p className="text-slate-300 mt-1 leading-relaxed">{radiologistNotes}</p>
          </div>
          <Badge variant="outline" className="text-[10px] text-emerald-400 border-emerald-800 bg-emerald-950/30 whitespace-nowrap">
            Firmado por Radiología
          </Badge>
        </div>
      )}
    </div>
  );
}
