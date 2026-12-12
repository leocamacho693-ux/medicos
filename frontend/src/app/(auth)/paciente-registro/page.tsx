'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UserCheck,
  Lock,
  Mail,
  User,
  CreditCard,
  Phone,
  Calendar,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Stethoscope,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function PacienteRegistroPage() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    identificationNumber: '',
    phone: '',
    dateOfBirth: '1995-05-15',
    gender: 'Masculino',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (formData.password.length < 6) {
      setError('La contraseña debe contener al menos 6 caracteres.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await api.post('/auth/register', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        identificationNumber: formData.identificationNumber,
        phone: formData.phone,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        email: formData.email,
        password: formData.password,
        role: 'PATIENT',
      });

      const { user, token } = res.data.data;
      login(user, token);
      router.push('/portal');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al completar el registro. Intente de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-teal-500 selection:text-white py-10">
      <div className="w-full max-w-lg">
        {/* Brand */}
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center space-x-2 text-white group">
            <div className="w-12 h-12 rounded-2xl bg-teal-600 flex items-center justify-center text-white shadow-lg shadow-teal-600/30 group-hover:scale-105 transition-transform">
              <UserCheck className="w-7 h-7" />
            </div>
            <div className="text-left">
              <span className="font-extrabold text-2xl tracking-tight block leading-tight">
                Médico <span className="text-teal-400">al Día</span>
              </span>
              <span className="text-[11px] text-teal-400 font-bold uppercase tracking-wider block">
                Registro de Nuevo Paciente
              </span>
            </div>
          </Link>
          <p className="text-slate-400 text-sm mt-2">
            Cree su cuenta personal para apartar citas médicas y gestionar sus pagos de consulta.
          </p>
        </div>

        {/* Register Card */}
        <Card className="bg-slate-900 border-slate-800 shadow-2xl">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-xl text-white font-bold">Datos del Paciente</CardTitle>
            <CardDescription className="text-slate-400 text-xs">
              Complete los siguientes campos obligatorios para dar de alta su ficha
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-red-950/60 border border-red-800/80 rounded-lg flex items-center space-x-2 text-red-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Nombres y Apellidos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Nombre</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <Input
                      type="text"
                      name="firstName"
                      required
                      placeholder="Ej. Juan"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="pl-9 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-teal-500 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Apellido</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <Input
                      type="text"
                      name="lastName"
                      required
                      placeholder="Ej. Pérez"
                      value={formData.lastName}
                      onChange={handleChange}
                      className="pl-9 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-teal-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Documento de Identidad y Teléfono */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Documento de Identidad</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <Input
                      type="text"
                      name="identificationNumber"
                      required
                      placeholder="Ej. 32.456.789"
                      value={formData.identificationNumber}
                      onChange={handleChange}
                      className="pl-9 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-teal-500 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Teléfono Móvil</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <Input
                      type="tel"
                      name="phone"
                      required
                      placeholder="Ej. +54 9 11 5566-7788"
                      value={formData.phone}
                      onChange={handleChange}
                      className="pl-9 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-teal-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Fecha de Nacimiento y Género */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Fecha de Nacimiento</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <Input
                      type="date"
                      name="dateOfBirth"
                      required
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      className="pl-9 bg-slate-950 border-slate-700 text-white focus-visible:ring-teal-500 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Género</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full h-10 px-3 rounded-md bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
              </div>

              {/* Correo Electrónico */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Correo Electrónico (Será su Usuario)</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <Input
                    type="email"
                    name="email"
                    required
                    placeholder="micorreo@gmail.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-9 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-teal-500 text-sm"
                  />
                </div>
              </div>

              {/* Contraseña y Confirmar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Contraseña</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      placeholder="Mínimo 6 caracteres"
                      value={formData.password}
                      onChange={handleChange}
                      className="pl-9 pr-10 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-teal-500 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200 transition p-1 rounded focus:outline-hidden"
                      title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Confirmar Contraseña</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <Input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      required
                      placeholder="Repita su contraseña"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="pl-9 pr-10 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-teal-500 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200 transition p-1 rounded focus:outline-hidden"
                      title={showConfirmPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-teal-600 hover:bg-teal-500 text-white font-semibold shadow-lg shadow-teal-600/20 transition-all mt-4"
              >
                {isLoading ? (
                  <span className="flex items-center space-x-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    <span>Registrando cuenta...</span>
                  </span>
                ) : (
                  <span className="flex items-center justify-center space-x-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Crear Cuenta y Apartar Cita</span>
                  </span>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col space-y-3 border-t border-slate-800/80 pt-4 text-center">
            <p className="text-xs text-slate-400">
              ¿Ya estás registrado como paciente?{' '}
              <Link href="/paciente-login" className="text-teal-400 hover:text-teal-300 font-semibold underline underline-offset-4">
                Iniciar Sesión
              </Link>
            </p>

            <div className="pt-2">
              <Link
                href="/doctor-login"
                className="inline-flex items-center space-x-1.5 text-xs text-slate-500 hover:text-sky-400 transition-colors"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>¿Eres médico especialista? Acceso profesional aquí</span>
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
