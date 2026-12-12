'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bot,
  X,
  Send,
  MessageSquare,
  Calendar,
  CalendarPlus,
  Users,
  Search,
  CheckCircle2,
  Phone,
  FileImage,
  DollarSign,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  Stethoscope,
  Clock,
  Mic,
  MicOff,
  Mail,
  Copy,
  Check,
  Volume2,
} from 'lucide-react';
import { usePatients } from '@/hooks/usePatients';
import { useAppointments, useCreateAppointment } from '@/hooks/useAppointments';

interface Message {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
  actionType?: 'whatsapp' | 'email' | 'appointment_list' | 'patient_card' | 'quick_links' | 'schedule_form';
  whatsappData?: {
    patientName: string;
    phone: string;
    message: string;
  };
  emailData?: {
    patientName: string;
    email: string;
    subject: string;
    body: string;
  };
  patientData?: any;
  appointmentsData?: any[];
}

export function VirtualMedicalAssistant() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Visibilidad y arrastre con el dedo (Touch & Drag)
  const [isVisible, setIsVisible] = useState(true);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const bubbleRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
    hasMoved: boolean;
  }>({
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
    hasMoved: false,
  });

  // Reaparece automáticamente cada vez que se abre o cambia de ventana / ruta
  useEffect(() => {
    setIsVisible(true);
  }, [pathname]);

  // Voice Dictation (Web Speech API)
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Data sources
  const { data: patients = [] } = usePatients();
  const { data: appointments = [], refetch: refetchAppointments } = useAppointments();
  const createAppointment = useCreateAppointment();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const initialGreeting: Message = {
    id: 'msg-welcome',
    sender: 'assistant',
    text: '¡Hola, Doctor(a)! Soy el **Dr. Al Día**, su Asistente Virtual Oficial de Médico al Día.\n\n🎙️ Cuenta con **dictado por voz** activando el micrófono para gestionar el consultorio:\n• *"Enviar correo a Carlos Gómez"*\n• *"Enviar WhatsApp a Sofía con recordatorio"*\n• *"¿Cuáles son mis citas de hoy?"*\n• *"Buscar historia clínica 34.890.120"*\n\n¿En qué le puedo colaborar hoy?',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    actionType: 'quick_links',
  };

  const [messages, setMessages] = useState<Message[]>([initialGreeting]);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'es-ES';
        recognition.continuous = false;
        recognition.interimResults = true;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setInputText(currentTranscript);
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition error:', event.error);
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      } else {
        setSpeechSupported(false);
      }
    }
  }, []);

  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) {
      alert('El reconocimiento de voz por micrófono no está soportado en este navegador. Se recomienda usar Google Chrome o Microsoft Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Error starting recognition:', err);
      }
    }
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = (textToSend?: string) => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    const text = (textToSend || inputText).trim();
    if (!text) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      processUserQuery(text);
      setIsTyping(false);
    }, 450);
  };

  const processUserQuery = (query: string) => {
    const q = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    // Helper: find target patient mentioned
    const findMentionedPatient = () => {
      return patients.find((p: any) => {
        const first = (p.user?.firstName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const last = (p.user?.lastName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return q.includes(first) || q.includes(last);
      }) || patients[0];
    };

    // 1. CORREO / EMAIL
    if (q.includes('correo') || q.includes('email') || q.includes('mail')) {
      const patient = findMentionedPatient();
      if (patient) {
        const pName = `${patient.user?.firstName} ${patient.user?.lastName}`;
        const pEmail = patient.user?.email || `${(patient.user?.firstName || 'paciente').toLowerCase()}@email.com`;
        
        let subject = `Indicaciones Médicas - Consultorio Médico al Día`;
        let body = `Estimado/a ${pName},\n\nLe escribimos desde el consultorio médico de Médico al Día con la Dra. Elena Martínez Sola referente a su atención médica.\n\nLe adjuntamos la información solicitada y le recordamos seguir las recomendaciones clínicas indicadas.\n\nPara cualquier consulta o ajuste en su cita, puede comunicarse directamente por este medio o al consultorio.\n\nAtentamente,\nDra. Elena Martínez Sola\nEspecialista en Medicina Interna\nMédico al Día`;

        if (q.includes('estudio') || q.includes('tac') || q.includes('rayos') || q.includes('resultado')) {
          subject = `Estudios Radiológicos Listos - Médico al Día`;
          body = `Estimado/a ${pName},\n\nLe informamos que sus estudios de imagenología (Rayos X / Tomografía) han sido procesados y están archivados en su expediente digital de Médico al Día.\n\nPor favor coordine su consulta de revisión médica.\n\nAtentamente,\nEquipo Médico al Día`;
        } else if (q.includes('receta') || q.includes('recipe') || q.includes('reposo')) {
          subject = `Emisión Oficial de Récipe y Reposo Médico - Médico al Día`;
          body = `Estimado/a ${pName},\n\nSe ha emitido y firmado digitalmente su récipe médico / certificado de reposo oficial en la plataforma Médico al Día.\n\nPuede descargarlo desde su portal de paciente o imprimirlo según sus necesidades.\n\nAtentamente,\nDra. Elena Martínez Sola`;
        }

        const reply: Message = {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          text: `He preparado el **correo electrónico oficial** para **${pName}** (${pEmail}). Puede revisarlo, copiarlo o abrir directamente su cliente de correo para enviarlo:`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actionType: 'email',
          emailData: {
            patientName: pName,
            email: pEmail,
            subject,
            body,
          },
        };
        setMessages((prev) => [...prev, reply]);
        return;
      }
    }

    // 2. WHATSAPP / MENSAJE
    if (q.includes('whatsapp') || q.includes('mensaje') || q.includes('notificar') || q.includes('recordatorio') || q.includes('escribir') || q.includes('enviar')) {
      const foundPatient = findMentionedPatient();

      if (foundPatient) {
        const pName = `${foundPatient.user?.firstName} ${foundPatient.user?.lastName}`;
        const pPhone = foundPatient.phone || '+54 11 6789-0123';
        
        let draftMessage = `Hola ${foundPatient.user?.firstName}, le escribimos desde el consultorio médico de Médico al Día con la Dra. Elena Martínez Sola. Le recordamos su consulta médica programada. Por favor confirme su asistencia respondiendo a este mensaje.`;
        if (q.includes('resultado') || q.includes('tac') || q.includes('rayos')) {
          draftMessage = `Hola ${foundPatient.user?.firstName}, le informamos que sus estudios radiológicos ya están disponibles en su expediente clínico de Médico al Día. Puede coordinar su consulta de revisión médica.`;
        } else if (q.includes('reposo') || q.includes('receta') || q.includes('recipe')) {
          draftMessage = `Hola ${foundPatient.user?.firstName}, su récipe y orden médica han sido emitidos oficialmente y están archivados en el sistema Médico al Día. Quedamos a su disposición.`;
        }

        const reply: Message = {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          text: `He preparado el mensaje de WhatsApp para el paciente **${pName}** (${pPhone}). Puede despacharlo con un clic:`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actionType: 'whatsapp',
          whatsappData: {
            patientName: pName,
            phone: pPhone,
            message: draftMessage,
          },
        };
        setMessages((prev) => [...prev, reply]);
        return;
      }
    }

    // 3. CITAS / SALA DE ESPERA
    if (q.includes('cita') || q.includes('agenda') || q.includes('espera') || q.includes('turno') || q.includes('consulta')) {
      if (q.includes('agregar') || q.includes('nueva') || q.includes('crear') || q.includes('agendar')) {
        const reply: Message = {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          text: 'Para **agregar una nueva cita**, puede utilizar el botón verde **`[+] Agregar Cita`** de la cabecera superior del panel, o indicarme a qué paciente desea agendarle turno.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actionType: 'schedule_form',
        };
        setMessages((prev) => [...prev, reply]);
        return;
      }

      const activeAppointments = appointments || [];
      const count = activeAppointments.length;

      const reply: Message = {
        id: `ast-${Date.now()}`,
        sender: 'assistant',
        text: count > 0
          ? `Actualmente tiene **${count} paciente(s) en agenda/sala de espera** para el día de hoy:`
          : 'En este momento **no tiene pacientes en espera**. Todas las consultas previas fueron concluidas.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionType: count > 0 ? 'appointment_list' : undefined,
        appointmentsData: activeAppointments,
      };
      setMessages((prev) => [...prev, reply]);
      return;
    }

    // 4. BUSCAR PACIENTE / HISTORIA CLÍNICA / DOCUMENTO DE IDENTIDAD
    if (q.includes('paciente') || q.includes('historia') || q.includes('documento') || q.includes('cedula') || q.includes('dni') || q.includes('buscar')) {
      const matched = patients.find((p: any) => {
        const num = (p.identificationNumber || '').replace(/\D/g, '');
        const qClean = q.replace(/\D/g, '');
        const first = (p.user?.firstName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const last = (p.user?.lastName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return (qClean.length >= 4 && num.includes(qClean)) || q.includes(first) || q.includes(last);
      }) || patients[0];

      if (matched) {
        const reply: Message = {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          text: `Encontré la ficha clínica de **${matched.user?.firstName} ${matched.user?.lastName}**:`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actionType: 'patient_card',
          patientData: matched,
        };
        setMessages((prev) => [...prev, reply]);
        return;
      }
    }

    // 5. HONORARIOS / FINANZAS / REPORTES
    if (q.includes('honorario') || q.includes('pago') || q.includes('dinero') || q.includes('ganancia') || q.includes('total') || q.includes('estadistica')) {
      const reply: Message = {
        id: `ast-${Date.now()}`,
        sender: 'assistant',
        text: '📊 **Resumen Financiero y Asistencial del Período:**\n\n• **Honorarios generados:** $ 1,840 USD (+18% respecto al mes anterior)\n• **Consultas facturadas:** 14 consultas realizadas\n• **Estudios de imagenología:** 14 archivados (2 informes pendientes)\n\nPuede ver el detalle completo en el módulo de [Control de Pagos & Finanzas](/pagos).',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, reply]);
      return;
    }

    // 6. RAYOS X & TOMOGRAFÍAS
    if (q.includes('rayo') || q.includes('tac') || q.includes('tomografia') || q.includes('imagen') || q.includes('dicom')) {
      const reply: Message = {
        id: `ast-${Date.now()}`,
        sender: 'assistant',
        text: 'Puede acceder al **Visor de Rayos X & TAC** con soporte para imágenes radiológicas y tomografías diagnósticas:',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionType: 'quick_links',
      };
      setMessages((prev) => [...prev, reply]);
      return;
    }

    // 7. DEFAULT INTELLIGENT CLINICAL RESPONSE
    const defaultReply: Message = {
      id: `ast-${Date.now()}`,
      sender: 'assistant',
      text: `Entendido, Doctor(a). ¿Desea que realice alguna de las siguientes acciones en **Médico al Día**?\n\n1. 📧 **Enviar un correo electrónico** a un paciente.\n2. 💬 **Enviar un mensaje de WhatsApp** con un clic.\n3. 📅 **Consultar la sala de espera** y próximas citas.\n4. 🔍 **Buscar expediente** por Documento de Identidad o nombre.\n\n*Puede usar el botón del micrófono 🎙️ para dictarme la orden directamente.*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actionType: 'quick_links',
    };
    setMessages((prev) => [...prev, defaultReply]);
  };

  const openWhatsApp = (phone: string, text: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const openEmailClient = (email: string, subject: string, body: string) => {
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  const copyEmailToClipboard = (email: string, subject: string, body: string) => {
    const fullText = `Para: ${email}\nAsunto: ${subject}\n\n${body}`;
    navigator.clipboard.writeText(fullText);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleReset = () => {
    setMessages([initialGreeting]);
  };

  // Drag con el dedo (Touch en móviles)
  const handleTouchStart = (e: React.TouchEvent) => {
    if ((e.target as HTMLElement).closest('.dismiss-btn')) return;
    if (!bubbleRef.current) return;

    const touch = e.touches[0];
    const rect = bubbleRef.current.getBoundingClientRect();
    dragStartRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      initialX: rect.left,
      initialY: rect.top,
      hasMoved: false,
    };
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const deltaX = touch.clientX - dragStartRef.current.startX;
    const deltaY = touch.clientY - dragStartRef.current.startY;

    if (Math.hypot(deltaX, deltaY) > 8) {
      dragStartRef.current.hasMoved = true;
    }

    if (dragStartRef.current.hasMoved && bubbleRef.current) {
      const bubbleWidth = bubbleRef.current.offsetWidth || 180;
      const bubbleHeight = bubbleRef.current.offsetHeight || 56;
      const maxX = window.innerWidth - bubbleWidth - 10;
      const maxY = window.innerHeight - bubbleHeight - 15;

      const newX = Math.max(10, Math.min(maxX, dragStartRef.current.initialX + deltaX));
      const newY = Math.max(65, Math.min(maxY, dragStartRef.current.initialY + deltaY));

      setPosition({ x: newX, y: newY });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Drag con el ratón (Desktop)
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.dismiss-btn')) return;
    if (!bubbleRef.current) return;

    const rect = bubbleRef.current.getBoundingClientRect();
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: rect.left,
      initialY: rect.top,
      hasMoved: false,
    };
    setIsDragging(true);

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - dragStartRef.current.startX;
      const deltaY = moveEvent.clientY - dragStartRef.current.startY;

      if (Math.hypot(deltaX, deltaY) > 8) {
        dragStartRef.current.hasMoved = true;
      }

      if (dragStartRef.current.hasMoved && bubbleRef.current) {
        const bubbleWidth = bubbleRef.current.offsetWidth || 180;
        const bubbleHeight = bubbleRef.current.offsetHeight || 56;
        const maxX = window.innerWidth - bubbleWidth - 10;
        const maxY = window.innerHeight - bubbleHeight - 15;

        const newX = Math.max(10, Math.min(maxX, dragStartRef.current.initialX + deltaX));
        const newY = Math.max(65, Math.min(maxY, dragStartRef.current.initialY + deltaY));

        setPosition({ x: newX, y: newY });
      }
    };

    const onMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleBubbleClick = (e: React.MouseEvent) => {
    if (dragStartRef.current.hasMoved) {
      dragStartRef.current.hasMoved = false;
      return;
    }
    setIsOpen(true);
  };

  const handleDismiss = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    setIsVisible(false);
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Trigger Button: Mover con el dedo y desaparecer con botón X */}
      {isVisible && !isOpen && (
        <div
          ref={bubbleRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onClick={handleBubbleClick}
          style={
            position
              ? {
                  position: 'fixed',
                  left: `${position.x}px`,
                  top: `${position.y}px`,
                  touchAction: 'none',
                }
              : {
                  position: 'fixed',
                  bottom: '24px',
                  right: '24px',
                  touchAction: 'none',
                }
          }
          className={`z-50 select-none group relative transition-transform ${
            isDragging ? 'cursor-grabbing scale-105 shadow-2xl ring-2 ring-emerald-400' : 'cursor-grab'
          }`}
        >
          {/* Botón para desaparecer/ocultar el asistente (reaparece al abrir una nueva ventana) */}
          <button
            type="button"
            onClick={handleDismiss}
            onTouchStart={(e) => e.stopPropagation()}
            className="dismiss-btn absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-900/95 text-slate-300 hover:text-white hover:bg-rose-600 border border-slate-700 hover:border-rose-500 shadow-md flex items-center justify-center transition-all z-10 cursor-pointer"
            title="Ocultar asistente (volverá a aparecer al abrir otra ventana)"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div
            className="flex items-center space-x-3 pl-2 pr-4 py-2 bg-gradient-to-r from-sky-600 via-teal-600 to-emerald-600 hover:from-sky-500 hover:to-emerald-500 text-white rounded-full shadow-2xl shadow-sky-600/40 hover:scale-102 active:scale-95 transition-all duration-150 border border-white/20"
            title="Toca para abrir. Mantén presionado y arrastra con el dedo a cualquier parte de la pantalla."
          >
            <div className="relative pointer-events-none">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-emerald-300 shadow-md bg-slate-800 shrink-0">
                <img
                  src="/assistant.jpg"
                  alt="Dr. Al Día"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-slate-900 rounded-full animate-pulse" />
            </div>

            <div className="flex flex-col text-left pointer-events-none">
              <span className="font-black text-xs tracking-wide text-white leading-tight">
                Dr. Al Día
              </span>
              <span className="text-[10px] text-emerald-200 font-semibold flex items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 mr-1 animate-ping inline-block"></span>
                Asistente Virtual IA
              </span>
            </div>

            <Mic className="w-4 h-4 text-amber-300 animate-pulse ml-1 pointer-events-none" />
          </div>
        </div>
      )}

      {/* Floating Chat Drawer Window */}
      {isOpen && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 transition-all duration-300 overflow-hidden ${
            isExpanded
              ? 'w-[95vw] sm:w-[620px] h-[85vh] max-h-[820px]'
              : 'w-[92vw] sm:w-[440px] h-[600px]'
          }`}
        >
          {/* Chat Window Header */}
          <div className="bg-gradient-to-r from-sky-700 via-teal-700 to-emerald-700 text-white p-3.5 flex items-center justify-between shadow-md">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-emerald-300 shadow-md bg-slate-800 shrink-0">
                  <img
                    src="/assistant.jpg"
                    alt="Dr. Al Día"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-slate-900 rounded-full" />
              </div>

              <div>
                <div className="flex items-center space-x-1.5">
                  <h3 className="font-black text-sm leading-tight text-white">Dr. Al Día</h3>
                  <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded font-semibold text-emerald-100 flex items-center">
                    <Mic className="w-2.5 h-2.5 mr-0.5 text-amber-300" /> Micrófono Activo
                  </span>
                </div>
                <p className="text-[11px] text-sky-100 flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 mr-1.5 inline-block"></span>
                  Asistente Virtual Médico al Día
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={handleReset}
                title="Reiniciar conversación"
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? 'Restaurar tamaño' : 'Maximizar'}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Cerrar asistente"
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Suggestion Chips */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[11px]">
            <button
              onClick={() => handleSend('Enviar correo a Carlos Gómez')}
              className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold rounded-full border border-blue-200 dark:border-blue-800 whitespace-nowrap transition cursor-pointer flex items-center space-x-1"
            >
              <Mail className="w-3 h-3 text-blue-600" />
              <span>Correo Carlos</span>
            </button>
            <button
              onClick={() => handleSend('Enviar WhatsApp a Carlos Gómez')}
              className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold rounded-full border border-emerald-200 dark:border-emerald-800 whitespace-nowrap transition cursor-pointer flex items-center space-x-1"
            >
              <Phone className="w-3 h-3 text-emerald-600" />
              <span>WhatsApp Carlos</span>
            </button>
            <button
              onClick={() => handleSend('¿Cuáles son mis citas de hoy?')}
              className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-semibold rounded-full border border-sky-200 dark:border-sky-800 whitespace-nowrap transition cursor-pointer flex items-center space-x-1"
            >
              <Clock className="w-3 h-3 text-sky-600" />
              <span>Citas de hoy</span>
            </button>
            <button
              onClick={() => handleSend('Buscar paciente por Documento de Identidad')}
              className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold rounded-full border border-indigo-200 dark:border-indigo-800 whitespace-nowrap transition cursor-pointer flex items-center space-x-1"
            >
              <Search className="w-3 h-3 text-indigo-600" />
              <span>Buscar paciente</span>
            </button>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/50 dark:bg-slate-900/50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start items-start space-x-2'}`}
              >
                {m.sender === 'assistant' && (
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-emerald-400 shrink-0 mt-0.5 shadow-xs bg-slate-800">
                    <img
                      src="/assistant.jpg"
                      alt="Dr. Al Día"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-xs ${
                    m.sender === 'user'
                      ? 'bg-sky-600 text-white rounded-br-none'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200/80 dark:border-slate-700'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>

                  {/* 1. EMAIL DISPATCH CARD */}
                  {m.actionType === 'email' && m.emailData && (
                    <div className="mt-3 p-3 bg-blue-50/90 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px] text-blue-900 dark:text-blue-200 flex items-center">
                          <Mail className="w-3.5 h-3.5 mr-1 text-blue-600" />
                          Para: {m.emailData.patientName}
                        </span>
                        <span className="text-[10px] font-mono text-blue-800 dark:text-blue-300 bg-blue-100 dark:bg-blue-900 px-1.5 py-0.5 rounded">
                          {m.emailData.email}
                        </span>
                      </div>

                      <div className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-blue-200 dark:border-blue-800 text-[11px] space-y-1">
                        <p className="font-bold text-slate-800 dark:text-slate-200">
                          Asunto: {m.emailData.subject}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line text-[10px] max-h-32 overflow-y-auto">
                          {m.emailData.body}
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => openEmailClient(m.emailData!.email, m.emailData!.subject, m.emailData!.body)}
                          className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold text-xs rounded-lg shadow-sm flex items-center justify-center space-x-1.5 transition cursor-pointer"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Abrir Correo y Enviar</span>
                          <ExternalLink className="w-3 h-3 ml-0.5" />
                        </button>
                        <button
                          onClick={() => copyEmailToClipboard(m.emailData!.email, m.emailData!.subject, m.emailData!.body)}
                          className="px-3 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 flex items-center space-x-1"
                          title="Copiar texto del correo"
                        >
                          {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span className="hidden sm:inline">{copiedEmail ? 'Copiado' : 'Copiar'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 2. WHATSAPP DISPATCH CARD */}
                  {m.actionType === 'whatsapp' && m.whatsappData && (
                    <div className="mt-3 p-3 bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px] text-emerald-900 dark:text-emerald-200 flex items-center">
                          <Phone className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          Destinatario: {m.whatsappData.patientName}
                        </span>
                        <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900 px-1.5 py-0.5 rounded">
                          {m.whatsappData.phone}
                        </span>
                      </div>

                      <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-emerald-200 dark:border-emerald-800 text-[11px] text-slate-700 dark:text-slate-300 italic">
                        &ldquo;{m.whatsappData.message}&rdquo;
                      </div>

                      <button
                        onClick={() => openWhatsApp(m.whatsappData!.phone, m.whatsappData!.message)}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs rounded-lg shadow-sm flex items-center justify-center space-x-1.5 transition cursor-pointer"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Abrir WhatsApp y Enviar Mensaje</span>
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </button>
                    </div>
                  )}

                  {/* 3. APPOINTMENT LIST */}
                  {m.actionType === 'appointment_list' && m.appointmentsData && (
                    <div className="mt-2.5 space-y-2">
                      {m.appointmentsData.map((app: any) => (
                        <div
                          key={app.id}
                          className="p-2.5 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                        >
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white text-xs">
                              {app.patient?.user?.firstName} {app.patient?.user?.lastName}
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                              Hora: {new Date(app.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Doc: {app.patient?.identificationNumber}
                            </p>
                          </div>

                          <div className="flex items-center space-x-1.5">
                            {app.patient?.phone && (
                              <button
                                onClick={() => openWhatsApp(app.patient.phone, `Hola ${app.patient.user?.firstName}, le recordamos su consulta en Médico al Día.`)}
                                className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-md text-[10px] font-bold flex items-center"
                                title="Enviar WhatsApp"
                              >
                                <Phone className="w-3 h-3 mr-0.5" /> WA
                              </button>
                            )}
                            <Link
                              href={`/consultas/${app.patientId}?appointmentId=${app.id}`}
                              className="px-2 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-md text-[10px] font-bold"
                            >
                              Atender
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 4. PATIENT CARD */}
                  {m.actionType === 'patient_card' && m.patientData && (
                    <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 dark:text-white text-xs">
                          {m.patientData.user?.firstName} {m.patientData.user?.lastName}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">
                          Doc: {m.patientData.identificationNumber}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Grupo Sanguíneo:</span>
                          <strong>{m.patientData.bloodType || 'O+'}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Alergias:</span>
                          <strong className="text-rose-600">{m.patientData.allergies || 'Ninguna'}</strong>
                        </div>
                      </div>

                      <div className="pt-1 flex items-center space-x-2">
                        {m.patientData.phone && (
                          <button
                            onClick={() => openWhatsApp(m.patientData.phone, `Hola ${m.patientData.user?.firstName}, le escribimos desde Médico al Día.`)}
                            className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-lg flex items-center justify-center space-x-1"
                          >
                            <Phone className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleSend(`Enviar correo a ${m.patientData.user?.firstName}`)}
                          className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold rounded-lg flex items-center justify-center space-x-1"
                        >
                          <Mail className="w-3 h-3" />
                          <span>Correo</span>
                        </button>
                        <Link
                          href={`/consultas/${m.patientData.id}`}
                          className="flex-1 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold rounded-lg flex items-center justify-center space-x-1 text-center"
                        >
                          <Stethoscope className="w-3 h-3" />
                          <span>Historia</span>
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* 5. QUICK LINKS / ACTIONS */}
                  {m.actionType === 'quick_links' && (
                    <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                      <button
                        onClick={() => handleSend('Enviar correo a Carlos Gómez')}
                        className="p-2 bg-slate-50 dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg border border-slate-200 dark:border-slate-600 text-left font-semibold text-slate-700 dark:text-slate-200 flex items-center space-x-1.5 transition"
                      >
                        <Mail className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>Enviar Correo</span>
                      </button>

                      <button
                        onClick={() => handleSend('Enviar recordatorio de cita')}
                        className="p-2 bg-slate-50 dark:bg-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg border border-slate-200 dark:border-slate-600 text-left font-semibold text-slate-700 dark:text-slate-200 flex items-center space-x-1.5 transition"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Mensaje WhatsApp</span>
                      </button>

                      <Link
                        href="/visor-rx"
                        className="p-2 bg-slate-50 dark:bg-slate-700 hover:bg-sky-50 dark:hover:bg-sky-950/40 rounded-lg border border-slate-200 dark:border-slate-600 text-left font-semibold text-slate-700 dark:text-slate-200 flex items-center space-x-1.5 transition"
                      >
                        <FileImage className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        <span>Rayos X & TAC</span>
                      </Link>

                      <Link
                        href="/pacientes"
                        className="p-2 bg-slate-50 dark:bg-slate-700 hover:bg-teal-50 dark:hover:bg-teal-950/40 rounded-lg border border-slate-200 dark:border-slate-600 text-left font-semibold text-slate-700 dark:text-slate-200 flex items-center space-x-1.5 transition"
                      >
                        <Users className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span>Directorio Pacientes</span>
                      </Link>
                    </div>
                  )}
                </div>

                <span className="text-[10px] text-slate-400 mt-1 px-1">
                  {m.timestamp}
                </span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center space-x-2 text-slate-500 text-xs pl-1">
                <div className="w-6 h-6 rounded-full overflow-hidden border border-emerald-400 shrink-0 bg-slate-800 animate-pulse">
                  <img src="/assistant.jpg" alt="Dr. Al Día" className="w-full h-full object-cover" />
                </div>
                <span>Dr. Al Día redactando respuesta...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Active Voice Listening Indicator Banner */}
          {isListening && (
            <div className="bg-rose-500 text-white px-3 py-1.5 text-xs flex items-center justify-between animate-pulse">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                <span className="font-bold">🎙️ Escuchando su voz en español... Hable ahora</span>
              </div>
              <button
                onClick={toggleListening}
                className="text-[11px] underline font-semibold cursor-pointer hover:text-rose-100"
              >
                Detener
              </button>
            </div>
          )}

          {/* Chat Input Bar with Microphone Dictation */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center space-x-2"
            >
              {/* Dictation / Microphone Button */}
              <button
                type="button"
                onClick={toggleListening}
                className={`p-2.5 rounded-xl transition cursor-pointer flex items-center justify-center ${
                  isListening
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/40 ring-2 ring-rose-400 animate-pulse'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                }`}
                title={isListening ? 'Haga clic para detener dictado' : 'Haga clic para dictar con su voz (Micrófono)'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-emerald-600" />}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  isListening
                    ? 'Dictando por voz... hable al micrófono...'
                    : "Escriba o dicte: 'Enviar correo a Carlos', 'WhatsApp a Sofía'..."
                }
                className={`flex-1 px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 transition ${
                  isListening
                    ? 'border-rose-400 ring-2 ring-rose-300/40'
                    : 'border-slate-300 dark:border-slate-700 focus:ring-emerald-500'
                }`}
              />

              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl shadow-sm transition cursor-pointer active:scale-95"
                title="Enviar mensaje al asistente"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5 px-1">
              <span>🎙️ Dictado por voz en español soportado</span>
              <span>📧 Correo • 💬 WhatsApp</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
