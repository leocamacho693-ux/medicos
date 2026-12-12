'use client';

import React, { useState } from 'react';
import { Pill, Download, Printer, ShieldCheck, Clock, Calendar, FileDown } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useMyPatientProfile } from '@/hooks/usePatients';
import { formatDate } from '@/lib/utils';
import { api } from '@/lib/api';

export default function MisRecetasPage() {
  const { data: patient, isLoading } = useMyPatientProfile();

  const prescriptions = patient?.prescriptions || [];

  const handleDownload = async (prescriptionId: string, code: string) => {
    try {
      const response = await api.get(`/documents/prescriptions/${prescriptionId}/pdf`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Recipe-Medico-${code}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Error al descargar el archivo del récipe.');
    }
  };

  const handlePrint = async (prescriptionId: string) => {
    try {
      const response = await api.get(`/documents/prescriptions/${prescriptionId}/pdf`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = url;
      document.body.appendChild(iframe);
      iframe.onload = () => {
        iframe.contentWindow?.print();
      };
    } catch {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Mis Récipes y Prescripciones Médicas</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Documentos oficiales con validez farmacéutica, posología indicada y código QR de autenticidad
        </p>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-slate-400">Cargando recetas...</div>
        ) : prescriptions.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center text-xs text-slate-400">
              No cuenta con récipes médicos emitidos hasta la fecha.
            </CardContent>
          </Card>
        ) : (
          prescriptions.map((presc) => (
            <Card key={presc.id} className="border border-slate-200 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 transition">
              <CardHeader className="p-5 pb-3 bg-slate-50/70 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-sm font-bold text-sky-800 dark:text-sky-400">
                      RÉCIPE OFICIAL {presc.code}
                    </span>
                    <Badge variant="outline" className="text-[10px] bg-white dark:bg-slate-800">
                      Válido hasta: {formatDate(presc.validUntil)}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Emitido por {presc.doctor?.user?.firstName} {presc.doctor?.user?.lastName} ({presc.doctor?.specialty}) • Mat. {presc.doctor?.licenseNumber}
                  </p>
                </div>

                {/* Generar PDF al lado de Imprimir */}
                <div className="flex items-center space-x-2 self-start sm:self-auto">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDownload(presc.id, presc.code)}
                    className="h-8 text-xs border-sky-600 text-sky-700 hover:bg-sky-50 dark:border-sky-500 dark:text-sky-400 dark:hover:bg-sky-950/40 flex items-center space-x-1.5"
                  >
                    <FileDown className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>Generar Archivo en PDF</span>
                  </Button>

                  <Button
                    size="sm"
                    variant="medical"
                    onClick={() => handlePrint(presc.id)}
                    className="h-8 text-xs flex items-center space-x-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Imprimir</span>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="p-5 space-y-4">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center">
                    <Pill className="w-3.5 h-3.5 mr-1 text-sky-600 dark:text-sky-400" /> Medicamentos Prescritos
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {presc.items?.map((item, idx) => (
                      <div key={idx} className="p-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900 dark:text-white">{item.medicationName}</span>
                          <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 font-mono">{item.dosage}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          <strong>Posología:</strong> {item.frequency} durante {item.duration}
                        </p>
                        {item.instructions && (
                          <p className="text-[11px] text-slate-500 italic">
                            Indicación: {item.instructions}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {presc.generalNotes && (
                  <div className="p-3 bg-sky-50/60 dark:bg-slate-900 rounded-md border border-sky-100 dark:border-slate-800 text-xs text-sky-950 dark:text-sky-300">
                    <strong>Pautas Generales:</strong> {presc.generalNotes}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Sello Electrónico de Verificación Oficial</span>
                  </div>
                  <span className="font-mono text-[10px]">{presc.verificationHash}</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
