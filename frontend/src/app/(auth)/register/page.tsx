'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HeartPulse, Stethoscope, User, AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [role, setRole] = useState<'PATIENT' | 'DOCTOR'>('PATIENT');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');

  // Patient fields
  const [identificationNumber, setIdentificationNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('Masculino');

  // Doctor fields
  const [licenseNumber, setLicenseNumber] = useState('');
  const [specialty, setSpecialty] = useState('Medicina General');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const payload: any = {
        role,
        firstName,
        lastName,
        email,
        password,
        phone,
      };

      if (role === 'PATIENT') {
        payload.identificationNumber = identificationNumber;
        payload.dateOfBirth = dateOfBirth;
        payload.gender = gender;
      } else {
        payload.licenseNumber = licenseNumber;
        payload.specialty = specialty;
      }

      const res = await api.post('/auth/register', payload);
      const { user, token } = res.data.data;
      login(user, token);

      if (user.role === 'DOCTOR') {
        router.push('/dashboard');
      } else {
        router.push('/portal');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error durante el registro.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 py-10">
      <div className="w-full max-w-lg">
        {/* Brand */}
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center space-x-2 text-white">
            <div className="w-9 h-9 rounded-xl bg-sky-600 flex items-center justify-center text-white shadow-lg">
              <HeartPulse className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black tracking-tight">Médico al Día</span>
          </Link>
          <p className="text-xs text-slate-400 mt-1">Crear nueva cuenta en la plataforma</p>
        </div>

        <Card className="bg-slate-900 border-slate-800 text-white shadow-2xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg text-white">Registro de Usuario</CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Seleccione su rol asistencial o de paciente
            </CardDescription>

            {/* Role Switcher */}
            <div className="grid grid-cols-2 gap-2 mt-3 p-1 bg-slate-800/80 rounded-lg border border-slate-700">
              <button
                type="button"
                onClick={() => setRole('PATIENT')}
                className={`py-2 text-xs font-semibold rounded-md flex items-center justify-center space-x-1.5 transition ${
                  role === 'PATIENT' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Soy Paciente</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('DOCTOR')}
                className={`py-2 text-xs font-semibold rounded-md flex items-center justify-center space-x-1.5 transition ${
                  role === 'DOCTOR' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Stethoscope className="w-4 h-4" />
                <span>Soy Médico</span>
              </button>
            </div>
          </CardHeader>

          <CardContent>
            {error && (
              <div className="p-3 mb-4 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">Nombre</label>
                  <Input
                    required
                    placeholder="Elena"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="h-9 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">Apellido</label>
                  <Input
                    required
                    placeholder="Martínez"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="h-9 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">Correo Electrónico</label>
                <Input
                  type="email"
                  required
                  placeholder="ejemplo@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-9 bg-slate-800 border-slate-700 text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">Contraseña</label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Min. 8 caracteres"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-9 pr-9 bg-slate-800 border-slate-700 text-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-200 transition p-0.5 rounded focus:outline-hidden"
                      title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">Teléfono Móvil</label>
                  <Input
                    placeholder="+54 11 0000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-9 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>
              </div>

              {/* Patient Fields */}
              {role === 'PATIENT' ? (
                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1">Documento de Identidad</label>
                      <Input
                        required
                        placeholder="38.990.123"
                        value={identificationNumber}
                        onChange={(e) => setIdentificationNumber(e.target.value)}
                        className="h-9 bg-slate-800 border-slate-700 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1">Fecha de Nacimiento</label>
                      <Input
                        type="date"
                        required
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="h-9 bg-slate-800 border-slate-700 text-white text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1">Género</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full h-9 rounded-md bg-slate-800 border border-slate-700 text-white px-3 text-xs"
                    >
                      <option value="Masculino">Masculino</option>
                      <option value="Femenino">Femenino</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                </div>
              ) : (
                /* Doctor Fields */
                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1">Matrícula Profesional</label>
                      <Input
                        required
                        placeholder="MP-90214"
                        value={licenseNumber}
                        onChange={(e) => setLicenseNumber(e.target.value)}
                        className="h-9 bg-slate-800 border-slate-700 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1">Especialidad Médica</label>
                      <Input
                        required
                        placeholder="Ej. Cardiología"
                        value={specialty}
                        onChange={(e) => setSpecialty(e.target.value)}
                        className="h-9 bg-slate-800 border-slate-700 text-white text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className={`w-full font-semibold h-10 mt-2 ${
                  role === 'PATIENT' ? 'bg-teal-600 hover:bg-teal-500' : 'bg-sky-600 hover:bg-sky-500'
                }`}
              >
                {isLoading ? 'Registrando cuenta...' : 'Crear Cuenta y Entrar'}
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>
          </CardContent>
          <CardFooter className="pt-0 border-t border-slate-800/60 flex justify-between items-center text-xs text-slate-400">
            <span>¿Ya posee una cuenta?</span>
            <Link href="/login" className="text-sky-400 hover:underline font-semibold">
              Iniciar sesión aquí
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
