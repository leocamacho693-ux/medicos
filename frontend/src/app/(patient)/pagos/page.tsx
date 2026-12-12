'use client';

import React, { useState } from 'react';
import { CreditCard, CheckCircle, Clock, ShieldCheck, Download } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PaymentModal } from '@/components/shared/PaymentModal';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Invoice } from '@/types';

export default function MisPagosPage() {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const { data: invoices, isLoading, refetch } = useQuery<Invoice[]>({
    queryKey: ['my-invoices'],
    queryFn: async () => {
      const res = await api.get('/finance/invoices');
      return res.data.data;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900">Pagos y Facturación Médica</h2>
        <p className="text-sm text-slate-500">
          Consulte sus facturas de consulta, liquide saldos pendientes y descargue comprobantes fiscales
        </p>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="p-12 text-center text-xs text-slate-400">Cargando facturas...</div>
          ) : !invoices || invoices.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No registra facturas o pagos pendientes en su cuenta.
            </div>
          ) : (
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-semibold text-[11px]">
                <tr>
                  <th className="p-4">N° Factura</th>
                  <th className="p-4">Fecha</th>
                  <th className="p-4">Concepto Médico</th>
                  <th className="p-4">Profesional</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                    <td className="p-4">{formatDate(inv.createdAt)}</td>
                    <td className="p-4 font-medium text-slate-800">{inv.concept}</td>
                    <td className="p-4">
                      {inv.doctor?.user?.firstName} {inv.doctor?.user?.lastName}
                    </td>
                    <td className="p-4 font-black text-slate-900">
                      {formatCurrency(Number(inv.totalAmount), inv.currency)}
                    </td>
                    <td className="p-4">
                      <Badge
                        variant={inv.status === 'COMPLETED' ? 'success' : 'warning'}
                        className="text-[10px]"
                      >
                        {inv.status === 'COMPLETED' ? 'Pagado' : 'Pendiente de Pago'}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      {inv.status === 'PENDING' ? (
                        <Button
                          size="sm"
                          onClick={() => setSelectedInvoice(inv)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 text-xs font-semibold"
                        >
                          <CreditCard className="w-3.5 h-3.5 mr-1.5" /> Pagar en Línea
                        </Button>
                      ) : (
                        <span className="text-emerald-600 font-semibold text-[11px] inline-flex items-center">
                          <CheckCircle className="w-3.5 h-3.5 mr-1" /> Liquidado
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Payment Processing Modal */}
      <PaymentModal
        isOpen={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        invoice={selectedInvoice}
        onSuccess={() => {
          refetch();
        }}
      />
    </div>
  );
}
