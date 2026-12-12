'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Stethoscope,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  ChevronLeft,
  FileText,
  Activity,
  Calendar,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function DoctorLoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [email, setEmail] = useState('doctor.martinez@mediconnect.com');
  const [password, setPassword] = useState('Password123!');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      const { user, token } = res.data.data;
      login(user, token);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al iniciar sesión. Verifique sus credenciales.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDoctorDemo = () => {
    setEmail('doctor.martinez@mediconnect.com');
    setPassword('Password123!');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 py-8">
      <div className="w-full max-w-md">
        {/* Enlace volver al inicio */}
        <Link
          href="/"
          className="inline-flex items-center text-xs text-slate-400 hover:text-white mb-6 transition"
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> Volver a la portada principal
        </Link>

        {/* Encabezado del Portal Médico */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-sky-600/20 border border-sky-500/40 text-sky-400 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-sky-600/20">
            <Stethoscope className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Portal Médico Profesional</h1>
          <p className="text-xs text-slate-400 mt-1">
            Gestión de Historias Clínicas, Récipes, Cirugías y Control de Pagos
          </p>
        </div>

        {/* Botón de Acceso Rápido Demo Médico */}
        <div className="mb-4 bg-slate-900 border border-sky-900/60 rounded-xl p-3 text-center">
          <p className="text-[11px] text-slate-400 font-medium mb-2">
            ⚡ Acceso Rápido para Especialistas (Cuenta de Demostración):
          </p>
          <button
            type="button"
            onClick={fillDoctorDemo}
            className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold transition flex items-center justify-center space-x-2"
          >
            <Stethoscope className="w-4 h-4" />
            <span>Usar cuenta: Dra. Elena Martínez Sola</span>
          </button>
        </div>

        {/* Tarjeta de Inicio de Sesión */}
        <Card className="bg-slate-900/90 border-slate-800 text-white shadow-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-white">Ingreso de Personal Sanitario</CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Acceda a sus pacientes, emisión de récipes y agenda quirúrgica
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="p-3 mb-4 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">Correo Institucional del Médico</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 h-10 bg-slate-800/80 border-slate-700 text-white text-xs"
                    placeholder="doctor@mediconnect.com"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">Contraseña</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 pr-10 h-10 bg-slate-800/80 border-slate-700 text-white text-xs"
                    placeholder="••••••••"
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

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold h-10 mt-2"
              >
                {isLoading ? 'Accediendo al Panel...' : 'Entrar al Panel Médico'}
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>
          </CardContent>

          <CardFooter className="pt-0 border-t border-slate-800/60 text-xs text-slate-400 flex flex-col space-y-2">
            <div className="flex items-center justify-between w-full pt-2">
              <span className="text-[11px]">¿Eres un paciente?</span>
              <Link href="/paciente-login" className="text-teal-400 hover:underline font-semibold text-xs">
                Ir al Portal de Pacientes &rarr;
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
