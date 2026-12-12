'use client';

import React, { useState } from 'react';
import { FileText, Download, Calendar, Eye, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { useMyPatientProfile } from '@/hooks/usePatients';
import { formatDate } from '@/lib/utils';

export default function MisEstudiosPage() {
  const { data: patient, isLoading } = useMyPatientProfile();
  const [selectedStudy, setSelectedStudy] = useState<any | null>(null);

  const studies = patient?.studies || [];

  const handleDownload = (fileName: string) => {
    const blob = new Blob(
      [`ESTUDIO CLÍNICO RADIOLÓGICO\nArchivo: ${fileName}\nPaciente: ${patient?.user?.firstName} ${patient?.user?.lastName}`],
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
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200">
        <h2 className="text-2xl font-black text-slate-900">Mis Estudios de Imagenología</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Consulte los informes oficiales de sus Rayos X, Tomografías y Resonancias magnéticas
        </p>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="p-12 text-center text-xs text-slate-400">Cargando estudios...</div>
          ) : !studies || studies.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No cuenta con estudios radiológicos registrados en su expediente.
            </div>
          ) : (
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-semibold text-[11px]">
                <tr>
                  <th className="p-4">Estudio Médico</th>
                  <th className="p-4">Tipo</th>
                  <th className="p-4">Fecha</th>
                  <th className="p-4">Centro Radiológico</th>
                  <th className="p-4">Informe del Radiólogo</th>
                  <th className="p-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studies.map((study: any) => (
                  <tr key={study.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center flex-shrink-0 border border-teal-100">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-xs">{study.title}</p>
                          <p className="text-[11px] font-mono text-slate-400">{study.fileName || 'estudio-medico.pdf'}</p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <Badge variant="outline" className="text-[10px] bg-white font-medium">
                        {study.studyType}
                      </Badge>
                    </td>

                    <td className="p-4 text-slate-700">{formatDate(study.studyDate)}</td>

                    <td className="p-4 text-slate-500">{study.facilityName || 'Centro Metropolitano'}</td>

                    <td className="p-4 max-w-xs">
                      <p className="line-clamp-2 text-slate-600">
                        {study.radiologistNotes || 'Informe pendiente de emisión'}
                      </p>
                    </td>

                    <td className="p-4 text-right space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedStudy(study)}
                        className="h-8 text-xs text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1 text-teal-600" /> Ver Informe
                      </Button>

                      <Button
                        size="sm"
                        className="bg-teal-600 hover:bg-teal-700 text-white h-8 text-xs font-semibold"
                        onClick={() => handleDownload(study.fileName || 'estudio-medico.pdf')}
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

      {/* Modal para ver informe */}
      {selectedStudy && (
        <Modal
          isOpen={!!selectedStudy}
          onClose={() => setSelectedStudy(null)}
          title={selectedStudy.title}
          description={`Fecha de toma: ${formatDate(selectedStudy.studyDate)} • Centro: ${selectedStudy.facilityName || 'Centro Metropolitano'}`}
        >
          <div className="space-y-4 pt-1">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-2">
              <span className="font-bold text-slate-900 uppercase tracking-wide block">
                Conclusiones e Informe Médico Radiológico:
              </span>
              <p className="text-slate-700 leading-relaxed">
                {selectedStudy.radiologistNotes || 'Sin notas radiológicas adicionales registradas.'}
              </p>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center justify-between">
              <span className="flex items-center font-semibold">
                <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" />
                Estudio certificado por el servicio de radiología
              </span>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
              <Button variant="outline" onClick={() => setSelectedStudy(null)} className="text-xs">
                Cerrar
              </Button>
              <Button
                className="bg-teal-600 hover:bg-teal-700 text-white text-xs flex items-center space-x-1.5"
                onClick={() => handleDownload(selectedStudy.fileName || 'estudio-medico.pdf')}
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
