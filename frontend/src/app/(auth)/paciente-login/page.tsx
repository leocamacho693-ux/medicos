'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UserCheck,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  CalendarCheck,
  CreditCard,
  FileText,
  Stethoscope,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function PacienteLoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [email, setEmail] = useState('carlos.gomez@gmail.com');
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
      router.push('/portal');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al iniciar sesión. Verifique su correo y contraseña.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillPatientDemo = () => {
    setEmail('carlos.gomez@gmail.com');
    setPassword('Password123!');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-teal-500 selection:text-white">
      <div className="w-full max-w-md">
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
                Portal del Paciente
              </span>
            </div>
          </Link>
          <p className="text-slate-400 text-sm mt-2">
            Acceso seguro para apartar citas, registrar pagos y consultar sus recetas.
          </p>
        </div>

        {/* Quick Demo Button */}
        <div className="mb-4 bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-md">
          <p className="text-xs text-slate-400 mb-2 font-medium flex items-center justify-between">
            <span>⚡ Acceso Rápido de Prueba:</span>
            <span className="text-[10px] text-teal-400 bg-teal-950/60 px-2 py-0.5 rounded border border-teal-800/40">Demo</span>
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fillPatientDemo}
            className="w-full text-xs border-teal-800/50 hover:bg-teal-950/50 text-teal-300 font-medium flex items-center justify-center space-x-2"
          >
            <UserCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>Cargar Cuenta Paciente: Carlos Gómez</span>
          </Button>
        </div>

        {/* Login Card */}
        <Card className="bg-slate-900 border-slate-800 shadow-2xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl text-white font-bold">Ingreso de Pacientes</CardTitle>
            <CardDescription className="text-slate-400 text-xs">
              Ingrese con su correo electrónico registrado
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
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Correo Electrónico</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <Input
                    type="email"
                    required
                    placeholder="ejemplo@correo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-teal-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-300">Contraseña</label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 pr-10 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-teal-500"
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
                className="w-full bg-teal-600 hover:bg-teal-500 text-white font-semibold shadow-lg shadow-teal-600/20 transition-all mt-2"
              >
                {isLoading ? (
                  <span className="flex items-center space-x-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    <span>Validando acceso...</span>
                  </span>
                ) : (
                  <span className="flex items-center justify-center space-x-1.5">
                    <span>Ingresar a Mi Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </form>

            {/* Quick Benefits */}
            <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-lg bg-slate-950/50">
                <CalendarCheck className="w-4 h-4 text-teal-400 mx-auto mb-1" />
                <span className="text-[10px] text-slate-400 block font-medium">Apartar Cita</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/50">
                <CreditCard className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                <span className="text-[10px] text-slate-400 block font-medium">Registrar Pago</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/50">
                <FileText className="w-4 h-4 text-sky-400 mx-auto mb-1" />
                <span className="text-[10px] text-slate-400 block font-medium">Ver Récipes</span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col space-y-3 border-t border-slate-800/80 pt-4 text-center">
            <p className="text-xs text-slate-400">
              ¿No tienes cuenta de paciente?{' '}
              <Link href="/paciente-registro" className="text-teal-400 hover:text-teal-300 font-semibold underline underline-offset-4">
                Regístrate aquí
              </Link>
            </p>

            <div className="pt-2">
              <Link
                href="/doctor-login"
                className="inline-flex items-center space-x-1.5 text-xs text-slate-500 hover:text-sky-400 transition-colors"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>¿Eres médico o especialista? Entra por el Portal Médico</span>
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
