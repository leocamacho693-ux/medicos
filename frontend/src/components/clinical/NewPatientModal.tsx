'use client';

import React, { useState } from 'react';
import {
  X,
  UserPlus,
  Building2,
  CheckCircle2,
  AlertTriangle,
  HeartPulse,
  Phone,
  Mail,
  Calendar,
  FileText,
  Plus,
} from 'lucide-react';
import { useMedicalCenterStore } from '@/store/medicalCenterStore';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';

interface NewPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPatientCreated: () => void;
}

export function NewPatientModal({ isOpen, onClose, onPatientCreated }: NewPatientModalProps) {
  const { activeCenter, centers, addCenter } = useMedicalCenterStore();

  const [medicalCenter, setMedicalCenter] = useState(
    activeCenter && activeCenter !== 'ALL' ? activeCenter : centers[0] || 'Hospital Universitario San Lucas'
  );
  const [customCenterName, setCustomCenterName] = useState('');
  const [isAddingNewCenter, setIsAddingNewCenter] = useState(false);
  const [consultorioRoom, setConsultorioRoom] = useState('Consultorio 101');

  // Patient Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [identificationNumber, setIdentificationNumber] = useState('');
  const [phone, setPhone] = useState('+54 11 ');
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('1990-01-01');
  const [gender, setGender] = useState('Masculino');
  const [bloodType, setBloodType] = useState('O+');
  const [allergies, setAllergies] = useState('Ninguna conocida');
  const [chronicConditions, setChronicConditions] = useState('Ninguna conocida');
  const [treatmentStatus, setTreatmentStatus] = useState('ACTIVE');
  const [treatmentNotes, setTreatmentNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const targetCenter = isAddingNewCenter && customCenterName.trim()
      ? customCenterName.trim()
      : medicalCenter;

    if (!firstName.trim() || !lastName.trim() || !identificationNumber.trim()) {
      setErrorMsg('Por favor completa el nombre, apellido y Documento de Identidad.');
      return;
    }

    try {
      setIsSubmitting(true);

      if (isAddingNewCenter && customCenterName.trim()) {
        addCenter(customCenterName.trim());
      }

      await api.post('/patients', {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        identificationNumber: identificationNumber.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        medicalCenter: targetCenter,
        consultorioRoom: consultorioRoom.trim(),
        dateOfBirth,
        gender,
        bloodType,
        allergies: allergies.trim(),
        chronicConditions: chronicConditions.trim(),
        treatmentStatus,
        treatmentNotes: treatmentNotes.trim(),
      });

      onPatientCreated();
      onClose();
    } catch (err: any) {
      console.error('Error al registrar paciente:', err);
      setErrorMsg(err.response?.data?.message || 'Error al guardar la ficha del paciente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-sky-50 to-teal-50 dark:from-slate-800/60 dark:to-slate-800/30">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-md shadow-sky-600/20">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Registrar Paciente por Centro o Consultorio
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Asigna al paciente a la sede médica correspondiente para mantener sus registros organizados.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
            {errorMsg && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-700 dark:text-rose-300 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Medical Center / Clinic Selector */}
            <div className="p-4 bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-900 dark:text-white flex items-center space-x-1.5 uppercase text-[11px] tracking-wider">
                  <Building2 className="w-4 h-4 text-sky-600" />
                  <span>Centro Hospitalario o Consultorio Asignado</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsAddingNewCenter(!isAddingNewCenter)}
                  className="text-sky-600 hover:text-sky-700 font-semibold text-[11px] flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAddingNewCenter ? 'Seleccionar existente' : '+ Crear nuevo centro'}</span>
                </button>
              </div>

              {isAddingNewCenter ? (
                <div>
                  <input
                    type="text"
                    placeholder="Escribe el nombre del nuevo Centro Hospitalario o Consultorio Privado..."
                    value={customCenterName}
                    onChange={(e) => setCustomCenterName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-sky-300 dark:border-sky-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                    required
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                      Sede o Consultorio:
                    </label>
                    <select
                      value={medicalCenter}
                      onChange={(e) => setMedicalCenter(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 font-semibold cursor-pointer"
                    >
                      {centers.map((c) => (
                        <option key={c} value={c}>
                          {c.startsWith('Consultorio') ? '🩺' : '🏥'} {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                      Box / Número de Consultorio:
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Consultorio 204 / Box 3"
                      value={consultorioRoom}
                      onChange={(e) => setConsultorioRoom(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Patient Personal Data */}
            <div className="space-y-3">
              <h3 className="font-bold text-slate-700 dark:text-slate-300 uppercase text-[10px] tracking-wider">
                Datos Personales del Paciente
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Nombres *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Carlos Alberto"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Apellidos *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Gómez Herrera"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Documento de Identidad *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: 34.890.120"
                    value={identificationNumber}
                    onChange={(e) => setIdentificationNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Teléfono Móvil (WhatsApp) *
                  </label>
                  <input
                    type="text"
                    placeholder="+54 11 6789-0123"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Correo Electrónico (Para Portal Paciente)
                  </label>
                  <input
                    type="email"
                    placeholder="carlos.gomez@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Fecha de Nacimiento
                  </label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Sexo
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Grupo Sanguíneo
                  </label>
                  <select
                    value={bloodType}
                    onChange={(e) => setBloodType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                  >
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Clinical Alerts and Initial Treatment */}
            <div className="space-y-3 pt-2">
              <h3 className="font-bold text-slate-700 dark:text-slate-300 uppercase text-[10px] tracking-wider">
                Estado Clínico & Tratamiento
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Estado de Tratamiento
                  </label>
                  <select
                    value={treatmentStatus}
                    onChange={(e) => setTreatmentStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="ACTIVE">💊 En Tratamiento Activo</option>
                    <option value="COMPLETED">✅ Tratamiento Terminado</option>
                    <option value="SUSPENDED">⏸️ Tratamiento Suspendido</option>
                    <option value="CHECKUP">🩺 Requiere Chequeo</option>
                    <option value="CONTROL">📋 En Control Periódico</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Alergias Conocidas
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Penicilina, AINEs"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                    Notas y Observaciones de Tratamiento
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Instrucciones clínicas, pauta o motivo de inicio del tratamiento..."
                    value={treatmentNotes}
                    onChange={(e) => setTreatmentNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl font-semibold transition"
            >
              Cancelar
            </button>

            <Button
              type="submit"
              disabled={isSubmitting}
              variant="medical"
              className="font-bold flex items-center space-x-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Guardando...' : 'Guardar Paciente en el Centro'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
