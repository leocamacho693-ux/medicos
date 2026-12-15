'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HeartPulse, Stethoscope, User, AlertCircle, Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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

      if (user.role === 'DOCTOR') {
        router.push('/dashboard');
      } else if (user.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/portal');
      }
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

  const fillPatientDemo = () => {
    setEmail('carlos.gomez@gmail.com');
    setPassword('Password123!');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center space-x-2 text-white">
            <div className="w-10 h-10 rounded-xl bg-sky-600 flex items-center justify-center text-white shadow-lg shadow-sky-600/30">
              <HeartPulse className="w-6 h-6" />
            </div>
            <span className="text-2xl font-black tracking-tight">Médico al Día</span>
          </Link>
          <p className="text-xs text-slate-400 mt-1">Acceso seguro a la plataforma clínica</p>
        </div>

        {/* Demo Fast Login Pills */}
        <div className="mb-4 bg-slate-900 border border-slate-800 rounded-xl p-3">
          <p className="text-[11px] text-slate-400 font-medium mb-2 text-center">
            ⚡ Acceso Rápido con Cuentas Demo de Prueba:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={fillDoctorDemo}
              className="flex items-center justify-center space-x-1.5 p-2 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded-lg text-xs font-semibold border border-sky-950 transition"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Demo Doctora</span>
            </button>
            <button
              type="button"
              onClick={fillPatientDemo}
              className="flex items-center justify-center space-x-1.5 p-2 bg-slate-800 hover:bg-slate-700 text-teal-400 rounded-lg text-xs font-semibold border border-teal-950 transition"
            >
              <User className="w-3.5 h-3.5" />
              <span>Demo Paciente</span>
            </button>
          </div>
        </div>

        {/* Login Card */}
        <Card className="bg-slate-900/90 border-slate-800 text-white shadow-2xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg text-white">Iniciar Sesión</CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Ingrese su correo institucional o de paciente registrado
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="p-3 mb-4 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">Correo Electrónico</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <Input
                    type="email"
                    required
                    placeholder="doctor@mediconnect.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 h-10 bg-slate-800/80 border-slate-700 text-white text-xs placeholder:text-slate-500"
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
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 pr-10 h-10 bg-slate-800/80 border-slate-700 text-white text-xs placeholder:text-slate-500"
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
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold h-10"
              >
                {isLoading ? 'Autenticando...' : 'Ingresar al Portal'}
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>
          </CardContent>
          <CardFooter className="pt-0 border-t border-slate-800/60 flex justify-between items-center text-xs text-slate-400">
            <span>¿No tiene cuenta?</span>
            <Link href="/register" className="text-sky-400 hover:underline font-semibold">
              Registrarse aquí
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
