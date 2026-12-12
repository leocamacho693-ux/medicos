'use client';

import React, { useState } from 'react';
import { Calendar, Plus, Video, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { useAppointments, useCreateAppointment } from '@/hooks/useAppointments';
import { formatDateTime, translateAppointmentStatus } from '@/lib/utils';
import { api } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

export default function MisCitasPage() {
  const { data: appointments, isLoading, refetch } = useAppointments();
  const createAppointment = useCreateAppointment();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [doctorId, setDoctorId] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [type, setType] = useState<'IN_PERSON' | 'TELEMEDICINE'>('IN_PERSON');
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Doctors list for booking
  const { data: doctorsData } = useQuery({
    queryKey: ['available-doctors'],
    queryFn: async () => {
      // In production or demo, we can fetch active doctors
      return [
        { id: 'doctor-1', name: 'Dra. Elena Martínez Sola', specialty: 'Cardiología y Medicina Interna', fee: '$75.00' },
        { id: 'doctor-2', name: 'Dr. Alejandro Vargas Mendoza', specialty: 'Traumatología y Ortopedia', fee: '$80.00' },
      ];
    },
  });

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!dateTime || !reason) {
      setErrorMsg('Por favor complete la fecha, hora y motivo de consulta.');
      return;
    }

    try {
      // Find doctor id or fallback
      const targetDocId = doctorId || 'doctor-1';
      // In demo with seed database, we can also use direct appointment booking
      await createAppointment.mutateAsync({
        doctorId: targetDocId,
        dateTime: new Date(dateTime).toISOString(),
        type,
        reason,
      });

      setIsModalOpen(false);
      setReason('');
      setDateTime('');
      refetch();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Error al agendar la cita. Verifique el horario.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Mis Citas Médicas</h2>
          <p className="text-sm text-slate-500">
            Historial de consultas programadas, pasadas y acceso a telemedicina en vivo
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} className="bg-teal-600 hover:bg-teal-700 text-white text-xs">
          <Plus className="w-4 h-4 mr-1.5" /> Agendar Nueva Cita
        </Button>
      </div>

      <Card>
        <CardContent className="p-0 divide-y divide-slate-100">
          {isLoading ? (
            <div className="p-12 text-center text-xs text-slate-400">Cargando citas médicas...</div>
          ) : !appointments || appointments.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No tiene citas agendadas actualmente. ¡Haga click en &quot;Agendar Nueva Cita&quot; para programar una!
            </div>
          ) : (
            appointments.map((app) => (
              <div
                key={app.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex flex-col items-center justify-center text-teal-800 flex-shrink-0">
                    <span className="text-[10px] font-bold uppercase">
                      {new Date(app.dateTime).toLocaleDateString('es-ES', { month: 'short' })}
                    </span>
                    <span className="text-lg font-black leading-none">
                      {new Date(app.dateTime).getDate()}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-base font-bold text-slate-900">
                        {app.doctor?.user?.firstName} {app.doctor?.user?.lastName}
                      </h4>
                      <Badge variant="outline" className="text-[10px]">
                        {app.doctor?.specialty}
                      </Badge>
                      <Badge
                        variant={
                          app.status === 'COMPLETED'
                            ? 'success'
                            : app.status === 'CONFIRMED'
                            ? 'medical'
                            : 'warning'
                        }
                        className="text-[10px]"
                      >
                        {translateAppointmentStatus(app.status)}
                      </Badge>

                      {app.type === 'TELEMEDICINE' && (
                        <span className="inline-flex items-center text-[10px] text-purple-700 bg-purple-100 px-2 py-0.5 rounded font-medium">
                          <Video className="w-3 h-3 mr-1" /> Telemedicina
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 mt-1">
                      <strong>Motivo:</strong> {app.reason}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 flex items-center">
                      <Clock className="w-3 h-3 mr-1" /> {formatDateTime(app.dateTime)}
                    </p>
                  </div>
                </div>

                {app.type === 'TELEMEDICINE' && app.meetingUrl && app.status !== 'COMPLETED' && (
                  <a
                    href={app.meetingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center h-9 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                  >
                    <Video className="w-4 h-4 mr-1.5" /> Entrar a Videoconsulta
                  </a>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Booking Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Agendar Cita Médica"
        description="Seleccione especialista, modalidad presencial o virtual y horario deseado"
      >
        <form onSubmit={handleBookAppointment} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Especialista Médico</label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 text-xs"
            >
              {doctorsData?.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} - {doc.specialty} (Arancel: {doc.fee})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Modalidad de Atención</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 text-xs"
              >
                <option value="IN_PERSON">Presencial en Consultorio</option>
                <option value="TELEMEDICINE">Telemedicina (Videollamada)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Fecha y Hora</label>
              <Input
                type="datetime-local"
                required
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Motivo Principal de Consulta</label>
            <Input
              required
              placeholder="Ej. Control tensional, dolor en hombro izquierdo, etc."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="h-9 text-xs"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white">
              Confirmar Reserva
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
