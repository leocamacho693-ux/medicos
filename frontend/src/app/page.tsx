import Link from 'next/link';
import {
  HeartPulse,
  Stethoscope,
  UserCheck,
  ShieldCheck,
  FileText,
  Activity,
  CalendarCheck,
  CreditCard,
  FileSearch,
  Scissors,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between selection:bg-sky-500 selection:text-white">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-sky-600 flex items-center justify-center text-white shadow-lg shadow-sky-600/30">
            <HeartPulse className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white">Médico al Día</h1>
            <span className="text-[10px] text-sky-400 font-semibold uppercase tracking-wider block">
              Sistema Integral para Consultorios & Pacientes
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Link href="/doctor-login">
            <Button
              variant="outline"
              size="sm"
              className="border-sky-800/60 text-sky-400 bg-sky-950/40 hover:bg-sky-900/50 text-xs font-semibold"
            >
              <Stethoscope className="w-3.5 h-3.5 mr-1.5" />
              Portal Médico
            </Button>
          </Link>

          <Link href="/paciente-login">
            <Button
              variant="default"
              size="sm"
              className="bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-md shadow-teal-600/20"
            >
              <UserCheck className="w-3.5 h-3.5 mr-1.5" />
              Portal Paciente
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Hero & Split Portals */}
      <main className="flex-1 max-w-6xl mx-auto px-6 py-12 flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-sky-400 text-xs font-semibold mb-6">
          <Activity className="w-3.5 h-3.5 text-sky-400" />
          <span>Acceso Independiente y Optimizado: 0ms Latencia</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-4xl text-white leading-tight">
          Seleccione su punto de acceso al{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-blue-500">
            Sistema Clínico
          </span>
        </h2>

        <p className="mt-4 text-base text-slate-400 max-w-2xl leading-relaxed">
          Dos entornos independientes diseñados para agilizar la labor médica de los especialistas y facilitar el autoservicio a los pacientes.
        </p>

        {/* The Two Distinct Portals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mt-10 text-left">
          {/* 1. PORTAL DEL PACIENTE */}
          <div className="p-7 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-900/90 border border-teal-900/50 hover:border-teal-500 transition-all flex flex-col justify-between group shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-600/10 rounded-full blur-2xl group-hover:bg-teal-600/20 transition-all" />

            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-teal-600/20 text-teal-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <UserCheck className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold text-teal-400 bg-teal-950 px-2.5 py-1 rounded-full border border-teal-800">
                  Pacientes
                </span>
              </div>

              <h3 className="text-2xl font-bold text-white">Portal del Paciente</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Diseñado exclusivamente para que los pacientes gestionen sus necesidades médicas de forma fácil y directa:
              </p>

              <ul className="mt-4 space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center space-x-2">
                  <CalendarCheck className="w-4 h-4 text-teal-400 shrink-0" />
                  <span><strong>Apartar citas</strong> médicas presenciales o teleconsulta.</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CreditCard className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span><strong>Registrar pagos</strong> y comprobantes de atención.</span>
                </li>
                <li className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-sky-400 shrink-0" />
                  <span><strong>Descargar e imprimir</strong> sus récipes y reposos.</span>
                </li>
                <li className="flex items-center space-x-2">
                  <FileSearch className="w-4 h-4 text-amber-400 shrink-0" />
                  <span><strong>Ver archivos</strong> de Rayos X y Tomografías (0ms peso).</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 space-y-2.5 pt-4 border-t border-slate-800">
              <Link href="/paciente-login" className="block w-full">
                <Button className="w-full bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs py-5 shadow-lg shadow-teal-600/20 flex items-center justify-center space-x-1.5">
                  <span>Iniciar Sesión como Paciente</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/paciente-registro" className="block w-full">
                <Button
                  variant="outline"
                  className="w-full border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-xs py-4"
                >
                  ¿No tienes cuenta? Regístrate aquí para apartar cita
                </Button>
              </Link>
            </div>
          </div>

          {/* 2. PORTAL MÉDICO / ESPECIALISTA */}
          <div className="p-7 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-900/90 border border-sky-900/50 hover:border-sky-500 transition-all flex flex-col justify-between group shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-sky-600/10 rounded-full blur-2xl group-hover:bg-sky-600/20 transition-all" />

            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-sky-600/20 text-sky-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold text-sky-400 bg-sky-950 px-2.5 py-1 rounded-full border border-sky-800">
                  Médicos & Especialistas
                </span>
              </div>

              <h3 className="text-2xl font-bold text-white">Portal Médico</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Herramientas clínicas integradas para la labor asistencial, diagnóstica y quirúrgica:
              </p>

              <ul className="mt-4 space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-sky-400 shrink-0" />
                  <span><strong>Chequeo y control</strong> de sala de espera en tiempo real.</span>
                </li>
                <li className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                  <span><strong>Historias médicas</strong> completas y evolución clínica.</span>
                </li>
                <li className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-teal-400 shrink-0" />
                  <span><strong>Récipes y reposos:</strong> emisión e impresión directa.</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Scissors className="w-4 h-4 text-amber-400 shrink-0" />
                  <span><strong>Agendar operaciones</strong> y asignación de quirófano.</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CreditCard className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span><strong>Control de pagos:</strong> facturación y reportes de caja.</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 space-y-2.5 pt-4 border-t border-slate-800">
              <Link href="/doctor-login" className="block w-full">
                <Button className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs py-5 shadow-lg shadow-sky-600/20 flex items-center justify-center space-x-1.5">
                  <span>Acceder al Portal Médico</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <div className="text-center py-2 text-[11px] text-slate-500">
                Acceso con firma electrónica médica verificada
              </div>
            </div>
          </div>
        </div>

        {/* Enterprise Badges */}
        <div className="mt-14 pt-8 border-t border-slate-800/80 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Encriptación de Historias Médicas</span>
          </div>
          <div className="flex items-center space-x-2">
            <Sun className="w-4 h-4 text-amber-400" />
            <span>Tema Claro y Oscuro Soportado</span>
          </div>
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-sky-400" />
            <span>Imágenes RX & TAC Ligeras</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        © 2026 Médico al Día • Sistema Clínico Integral. Todos los derechos reservados.
      </footer>
    </div>
  );
}
