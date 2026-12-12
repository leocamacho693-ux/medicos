'use client';

import React, { useState } from 'react';
import {
  FileText,
  Download,
  Calendar,
  User,
  CheckCircle2,
  FileCheck,
  Search,
  Filter,
  Eye,
  FileCode,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';

interface MedicalStudyFile {
  id: string;
  title: string;
  fileName: string;
  fileSize: string;
  modality: 'Radiografía (RX)' | 'Tomografía (TAC)' | 'Resonancia (RMN)' | 'Ecografía';
  patientName: string;
  patientId: string;
  studyDate: string;
  facility: string;
  radiologistNotes: string;
}

const studyFiles: MedicalStudyFile[] = [
  {
    id: '1',
    title: 'Radiografía de Tórax PA y Lateral',
    fileName: 'RX_Torax_PA_GomezCarlos_202611.pdf',
    fileSize: '2.4 MB',
    modality: 'Radiografía (RX)',
    patientName: 'Carlos Gómez Herrera',
    patientId: '34.890.120',
    studyDate: '10/11/2026',
    facility: 'Centro Radiológico Metropolitano',
    radiologistNotes:
      'Índice cardiotorácico dentro de límites normales. Senos costofrénicos y cardiofrénicos libres. Sin consolidaciones parenquimatosas activas, masas ni neumotórax visible.',
  },
  {
    id: '2',
    title: 'Tomografía Axial Computarizada de Cráneo (TAC)',
    fileName: 'TAC_Craneal_Simple_RodriguezSofia_202611.pdf',
    fileSize: '6.8 MB',
    modality: 'Tomografía (TAC)',
    patientName: 'Sofía Rodríguez Paz',
    patientId: '40.231.554',
    studyDate: '12/11/2026',
    facility: 'Instituto de Tomografía y Diagnóstico',
    radiologistNotes:
      'Cortes axiales sin contraste endovenoso. Parénquima cerebral con densidad y diferenciación sustancia blanca-gris conservadas. Sistema ventricular simétrico sin efecto de masa.',
  },
  {
    id: '3',
    title: 'Resonancia Magnética de Rodilla Derecha (RMN)',
    fileName: 'RMN_Rodilla_Der_GomezCarlos_202611.pdf',
    fileSize: '8.1 MB',
    modality: 'Resonancia (RMN)',
    patientName: 'Carlos Gómez Herrera',
    patientId: '34.890.120',
    studyDate: '14/11/2026',
    facility: 'Clínica San Lucas - Diagnóstico Avanzado',
    radiologistNotes:
      'Cortes sagitales y coronales en T2. Discreta alteración de señal en cuerno posterior de menisco interno compatible con meniscopatía degenerativa grado I-II. Ligamentos cruzados íntegros.',
  },
  {
    id: '4',
    title: 'Tomografía de Tórax de Alta Resolución (TACAR)',
    fileName: 'TACAR_Torax_AltaResolucion_202611.pdf',
    fileSize: '9.4 MB',
    modality: 'Tomografía (TAC)',
    patientName: 'Carlos Gómez Herrera',
    patientId: '34.890.120',
    studyDate: '15/11/2026',
    facility: 'Instituto de Tomografía y Diagnóstico',
    radiologistNotes:
      'Patrón vascular normal. Ausencia de nódulos, bronquiectasias ni vidrio deslustrado. Vías aéreas principales permeables sin alteraciones parietales.',
  },
];

export default function DoctorVisorRxPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModality, setFilterModality] = useState<string>('TODOS');
  const [selectedFile, setSelectedFile] = useState<MedicalStudyFile | null>(null);

  const filteredStudies = studyFiles.filter((study) => {
    const matchesSearch =
      study.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      study.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      study.patientId.includes(searchTerm) ||
      study.fileName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesModality =
      filterModality === 'TODOS' || study.modality.includes(filterModality);

    return matchesSearch && matchesModality;
  });

  const handleDownloadMock = (fileName: string) => {
    // Generate lightweight mock document text file for instant download
    const blob = new Blob(
      [`INFORME MÉDICO DE ESTUDIO RADIOLÓGICO\nArchivo: ${fileName}\nEstado: Certificado`],
      { type: 'application/pdf' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <Badge variant="medical" className="text-[10px]">
              Expediente Digital
            </Badge>
            <span className="text-xs text-slate-500">• Repositorio de Documentos Clínicos</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">Archivos de Rayos X y Tomografías</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Informes oficiales, expedientes radiológicos y resultados de diagnóstico por imágenes
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs font-semibold px-3 py-1 bg-slate-50">
            {filteredStudies.length} archivos disponibles
          </Badge>
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda Rápida */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <Input
            placeholder="Buscar por paciente, Documento de Identidad o nombre de estudio..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9 text-xs bg-white"
          />
        </div>

        {/* Píldoras de Filtro por Tipo */}
        <div className="flex items-center space-x-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'TODOS', label: 'Todos' },
            { id: 'RX', label: 'Rayos X' },
            { id: 'TAC', label: 'Tomografías (TAC)' },
            { id: 'RMN', label: 'Resonancias (RMN)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterModality(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                filterModality === tab.id
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Archivos (Tabla Ultraliviana, Carga en 0ms) */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {filteredStudies.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              No se encontraron archivos con ese criterio de búsqueda.
            </div>
          ) : (
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-semibold text-[11px]">
                <tr>
                  <th className="p-3.5 pl-5">Estudio / Documento</th>
                  <th className="p-3.5">Modalidad</th>
                  <th className="p-3.5">Paciente</th>
                  <th className="p-3.5">Fecha</th>
                  <th className="p-3.5">Centro Diagnóstico</th>
                  <th className="p-3.5">Tamaño</th>
                  <th className="p-3.5 text-right pr-5">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudies.map((study) => (
                  <tr key={study.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3.5 pl-5">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center flex-shrink-0 border border-sky-100">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-xs">{study.title}</p>
                          <p className="text-[11px] font-mono text-slate-400">{study.fileName}</p>
                        </div>
                      </div>
                    </td>

                    <td className="p-3.5">
                      <Badge variant="outline" className="text-[10px] bg-white font-medium">
                        {study.modality}
                      </Badge>
                    </td>

                    <td className="p-3.5">
                      <span className="font-semibold text-slate-800">{study.patientName}</span>
                      <span className="block text-[10px] text-slate-400 font-mono">Doc. Identidad: {study.patientId}</span>
                    </td>

                    <td className="p-3.5 text-slate-600">{study.studyDate}</td>

                    <td className="p-3.5 text-slate-500">{study.facility}</td>

                    <td className="p-3.5 font-mono text-slate-500">{study.fileSize}</td>

                    <td className="p-3.5 text-right pr-5 space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedFile(study)}
                        className="h-7 text-xs text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1 text-sky-600" /> Ver Informe
                      </Button>

                      <Button
                        size="sm"
                        variant="medical"
                        onClick={() => handleDownloadMock(study.fileName)}
                        className="h-7 text-xs"
                      >
                        <Download className="w-3.5 h-3.5 mr-1" /> Descargar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Modal para Ver el Informe Clínico Completo */}
      {selectedFile && (
        <Modal
          isOpen={!!selectedFile}
          onClose={() => setSelectedFile(null)}
          title={selectedFile.title}
          description={`Paciente: ${selectedFile.patientName} (Doc. Identidad: ${selectedFile.patientId}) • Fecha: ${selectedFile.studyDate}`}
        >
          <div className="space-y-4 pt-1">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Modalidad:</span>
                <span className="font-bold text-slate-800">{selectedFile.modality}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Centro Médico Emisor:</span>
                <span className="font-semibold text-slate-700">{selectedFile.facility}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Nombre de Archivo:</span>
                <span className="font-mono text-slate-700">{selectedFile.fileName} ({selectedFile.fileSize})</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                Diagnóstico e Informe del Radiólogo:
              </label>
              <div className="p-4 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 leading-relaxed shadow-inner">
                {selectedFile.radiologistNotes}
              </div>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center justify-between">
              <span className="flex items-center font-semibold">
                <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" />
                Informe médico validado y firmado digitalmente
              </span>
              <span className="font-mono text-[10px] text-emerald-700">HASH: SHA256-RAD-78921</span>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
              <Button variant="outline" onClick={() => setSelectedFile(null)} className="text-xs">
                Cerrar
              </Button>
              <Button
                variant="medical"
                onClick={() => handleDownloadMock(selectedFile.fileName)}
                className="text-xs flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar Archivo Adjunto</span>
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
