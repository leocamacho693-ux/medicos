'use client';

import React, { useState } from 'react';
import { CreditCard, CheckCircle, ShieldCheck, Landmark, Smartphone, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';
import { Invoice } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  onSuccess?: () => void;
}

export function PaymentModal({ isOpen, onClose, invoice, onSuccess }: PaymentModalProps) {
  const [method, setMethod] = useState<'CARD' | 'BANK_TRANSFER' | 'DIGITAL_WALLET'>('CARD');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!invoice) return null;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsProcessing(true);

    try {
      await api.post(`/finance/invoices/${invoice.id}/pay`, {
        paymentMethod: method,
        transactionId: `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      });

      setIsSuccess(true);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al procesar el pago.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setIsSuccess(false);
    setError(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Pasarela de Pago Clínico Seguro"
      description={`Factura N° ${invoice.invoiceNumber} • Concepto: ${invoice.concept}`}
    >
      {isSuccess ? (
        <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h4 className="text-xl font-bold text-slate-900">¡Pago Procesado con Éxito!</h4>
          <p className="text-sm text-slate-600 max-w-sm">
            Se ha cancelado el monto de <strong>{formatCurrency(Number(invoice.totalAmount), invoice.currency)}</strong>. Se envió el comprobante a su correo electrónico.
          </p>
          <Button onClick={handleClose} variant="default" className="mt-4">
            Aceptar y Continuar
          </Button>
        </div>
      ) : (
        <form onSubmit={handlePay} className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Amount Box */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Monto Total a Liquidar</span>
              <p className="text-2xl font-black text-slate-900">
                {formatCurrency(Number(invoice.totalAmount), invoice.currency)}
              </p>
            </div>
            <div className="flex items-center space-x-1 text-emerald-600 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Cifrado TLS 256-bit</span>
            </div>
          </div>

          {/* Method Selection */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">Seleccione Método de Pago</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMethod('CARD')}
                className={`p-3 rounded-lg border text-xs font-medium flex flex-col items-center justify-center space-y-1 transition ${
                  method === 'CARD'
                    ? 'border-sky-600 bg-sky-50 text-sky-900 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <CreditCard className="w-5 h-5 text-sky-600" />
                <span>Tarjeta</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod('BANK_TRANSFER')}
                className={`p-3 rounded-lg border text-xs font-medium flex flex-col items-center justify-center space-y-1 transition ${
                  method === 'BANK_TRANSFER'
                    ? 'border-sky-600 bg-sky-50 text-sky-900 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Landmark className="w-5 h-5 text-indigo-600" />
                <span>Transferencia</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod('DIGITAL_WALLET')}
                className={`p-3 rounded-lg border text-xs font-medium flex flex-col items-center justify-center space-y-1 transition ${
                  method === 'DIGITAL_WALLET'
                    ? 'border-sky-600 bg-sky-50 text-sky-900 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Smartphone className="w-5 h-5 text-emerald-600" />
                <span>Billetera</span>
              </button>
            </div>
          </div>

          {/* Form Fields for Card */}
          {method === 'CARD' && (
            <div className="space-y-3 pt-1">
              <div>
                <label className="text-xs font-semibold text-slate-700">Nombre del Titular</label>
                <Input
                  required
                  placeholder="Como figura en la tarjeta"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Número de Tarjeta</label>
                <Input
                  required
                  placeholder="4500 0000 0000 0000"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  maxLength={19}
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Vencimiento</label>
                  <Input
                    required
                    placeholder="MM/AA"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    maxLength={5}
                    className="h-9 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">CVV / CVC</label>
                  <Input
                    required
                    type="password"
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    maxLength={4}
                    className="h-9 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {method === 'BANK_TRANSFER' && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5 text-slate-600">
              <p className="font-semibold text-slate-800">Datos Bancarios para Transferencia:</p>
              <p>Banco: Banco Metropolitano de la Salud</p>
              <p>CBU / IBAN: 0720192820000029384910</p>
              <p>Alias: MEDICO.AL.DIA.PAGOS</p>
              <p>CUIT / RIF: 30-71829381-4</p>
            </div>
          )}

          {method === 'DIGITAL_WALLET' && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1 text-slate-600 text-center">
              <p className="font-semibold text-slate-800">Escanee con su Billetera Digital favorita</p>
              <p className="text-[11px] text-slate-500">MercadoPago, Apple Pay, Google Wallet o PayPal</p>
              <div className="py-2 flex justify-center">
                <div className="w-28 h-28 bg-white border border-slate-300 rounded flex items-center justify-center font-mono text-[10px] text-slate-400">
                  [QR DINÁMICO]
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>
              Cancelar
            </Button>
            <Button type="submit" variant="default" disabled={isProcessing}>
              {isProcessing ? 'Procesando Transacción...' : `Pagar ${formatCurrency(Number(invoice.totalAmount), invoice.currency)}`}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
