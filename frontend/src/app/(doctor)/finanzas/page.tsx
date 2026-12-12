'use client';

import React, { useState } from 'react';
import { DollarSign, TrendingUp, Clock, CheckCircle, FileText, Download } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate, translatePaymentMethod, translatePaymentStatus } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export default function DoctorFinancePage() {
  const { data: summary, isLoading: isLoadingSummary } = useQuery({
    queryKey: ['doctor-financial-summary'],
    queryFn: async () => {
      const res = await api.get('/finance/summary');
      return res.data.data;
    },
  });

  const { data: invoices, isLoading: isLoadingInvoices } = useQuery({
    queryKey: ['doctor-invoices'],
    queryFn: async () => {
      const res = await api.get('/finance/invoices');
      return res.data.data;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900">Control Financiero y Honorarios Médicos</h2>
        <p className="text-sm text-slate-500">
          Facturación de consultas, liquidación de seguros y cobranza de aranceles
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Ingresos Cobrados</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">
                {formatCurrency(summary?.totalRevenue || 0, summary?.currency || 'USD')}
              </h3>
              <span className="text-[11px] text-emerald-600 font-semibold">
                {summary?.completedInvoicesCount || 0} consultas liquidadas
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Aranceles por Cobrar</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">
                {formatCurrency(summary?.pendingRevenue || 0, summary?.currency || 'USD')}
              </h3>
              <span className="text-[11px] text-amber-600 font-semibold">
                {summary?.pendingInvoicesCount || 0} facturas pendientes
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total de Facturas Emitidas</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">
                {summary?.totalInvoices || 0}
              </h3>
              <span className="text-[11px] text-sky-600 font-semibold">Período en curso</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invoices Ledger Table */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base">Libro de Facturación y Honorarios</CardTitle>
          <Button variant="outline" size="sm" className="text-xs">
            <Download className="w-3.5 h-3.5 mr-1" /> Exportar Libro Contable
          </Button>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {isLoadingInvoices ? (
            <div className="p-12 text-center text-xs text-slate-400">Cargando facturas...</div>
          ) : !invoices || invoices.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">No hay facturas registradas.</div>
          ) : (
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-semibold text-[11px]">
                <tr>
                  <th className="p-4">N° Factura</th>
                  <th className="p-4">Fecha</th>
                  <th className="p-4">Paciente</th>
                  <th className="p-4">Concepto Asistencial</th>
                  <th className="p-4">Monto Total</th>
                  <th className="p-4">Método</th>
                  <th className="p-4">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv: any) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                    <td className="p-4">{formatDate(inv.createdAt)}</td>
                    <td className="p-4 font-medium text-slate-800">
                      {inv.patient?.user?.firstName} {inv.patient?.user?.lastName}
                    </td>
                    <td className="p-4">{inv.concept}</td>
                    <td className="p-4 font-black text-slate-900">
                      {formatCurrency(Number(inv.totalAmount), inv.currency)}
                    </td>
                    <td className="p-4">
                      <span className="text-[11px] font-medium text-slate-700">
                        {translatePaymentMethod(inv.paymentMethod)}
                      </span>
                    </td>
                    <td className="p-4">
                      <Badge
                        variant={inv.status === 'COMPLETED' ? 'success' : 'warning'}
                        className="text-[10px]"
                      >
                        {translatePaymentStatus(inv.status)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
