'use client';

import React from 'react';
import { Activity, Heart, Thermometer, Wind, Scale, Droplet } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { VitalSigns } from '@/types';

interface VitalSignsFormProps {
  vitalSigns: VitalSigns;
  onChange: (signs: VitalSigns) => void;
}

export function VitalSignsForm({ vitalSigns, onChange }: VitalSignsFormProps) {
  const updateField = (field: keyof VitalSigns, value: any) => {
    const updated = { ...vitalSigns, [field]: value };

    // Calculate BMI automatically if weight and height exist
    if (field === 'weight' || field === 'height') {
      const w = field === 'weight' ? Number(value) : vitalSigns.weight;
      const h = field === 'height' ? Number(value) : vitalSigns.height;
      if (w && h && h > 0) {
        // height in meters
        const bmi = parseFloat((w / (h * h)).toFixed(2));
        updated.bmi = bmi;
      }
    }

    onChange(updated);
  };

  const getBmiBadge = (bmi?: number) => {
    if (!bmi) return null;
    if (bmi < 18.5) return <Badge variant="warning">Bajo Peso ({bmi})</Badge>;
    if (bmi < 25) return <Badge variant="success">Normal ({bmi})</Badge>;
    if (bmi < 30) return <Badge variant="warning">Sobrepeso ({bmi})</Badge>;
    return <Badge variant="destructive">Obesidad ({bmi})</Badge>;
  };

  return (
    <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-sky-600" />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Signos Vitales y Biometría
          </h4>
        </div>
        {getBmiBadge(vitalSigns.bmi)}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Blood Pressure */}
        <div>
          <label className="text-[11px] font-semibold text-slate-600 flex items-center mb-1">
            <Heart className="w-3.5 h-3.5 mr-1 text-rose-500" /> Tensión Art. (mmHg)
          </label>
          <Input
            placeholder="120/80"
            value={vitalSigns.bloodPressure || ''}
            onChange={(e) => updateField('bloodPressure', e.target.value)}
            className="h-8 text-xs bg-white"
          />
        </div>

        {/* Heart Rate */}
        <div>
          <label className="text-[11px] font-semibold text-slate-600 flex items-center mb-1">
            <Heart className="w-3.5 h-3.5 mr-1 text-red-500" /> Frec. Cardíaca (lpm)
          </label>
          <Input
            type="number"
            placeholder="72"
            value={vitalSigns.heartRate || ''}
            onChange={(e) => updateField('heartRate', e.target.value ? Number(e.target.value) : undefined)}
            className="h-8 text-xs bg-white"
          />
        </div>

        {/* Temperature */}
        <div>
          <label className="text-[11px] font-semibold text-slate-600 flex items-center mb-1">
            <Thermometer className="w-3.5 h-3.5 mr-1 text-amber-500" /> Temp (°C)
          </label>
          <Input
            type="number"
            step="0.1"
            placeholder="36.5"
            value={vitalSigns.temperature || ''}
            onChange={(e) => updateField('temperature', e.target.value ? Number(e.target.value) : undefined)}
            className="h-8 text-xs bg-white"
          />
        </div>

        {/* SpO2 */}
        <div>
          <label className="text-[11px] font-semibold text-slate-600 flex items-center mb-1">
            <Droplet className="w-3.5 h-3.5 mr-1 text-sky-500" /> Sat. O2 (%)
          </label>
          <Input
            type="number"
            placeholder="98"
            value={vitalSigns.oxygenSaturation || ''}
            onChange={(e) => updateField('oxygenSaturation', e.target.value ? Number(e.target.value) : undefined)}
            className="h-8 text-xs bg-white"
          />
        </div>

        {/* Respiratory Rate */}
        <div>
          <label className="text-[11px] font-semibold text-slate-600 flex items-center mb-1">
            <Wind className="w-3.5 h-3.5 mr-1 text-cyan-600" /> Frec. Resp. (rpm)
          </label>
          <Input
            type="number"
            placeholder="16"
            value={vitalSigns.respiratoryRate || ''}
            onChange={(e) => updateField('respiratoryRate', e.target.value ? Number(e.target.value) : undefined)}
            className="h-8 text-xs bg-white"
          />
        </div>

        {/* Weight */}
        <div>
          <label className="text-[11px] font-semibold text-slate-600 flex items-center mb-1">
            <Scale className="w-3.5 h-3.5 mr-1 text-slate-600" /> Peso (kg)
          </label>
          <Input
            type="number"
            step="0.1"
            placeholder="75.0"
            value={vitalSigns.weight || ''}
            onChange={(e) => updateField('weight', e.target.value ? Number(e.target.value) : undefined)}
            className="h-8 text-xs bg-white"
          />
        </div>

        {/* Height */}
        <div>
          <label className="text-[11px] font-semibold text-slate-600 flex items-center mb-1">
            <Scale className="w-3.5 h-3.5 mr-1 text-slate-600" /> Altura (m)
          </label>
          <Input
            type="number"
            step="0.01"
            placeholder="1.75"
            value={vitalSigns.height || ''}
            onChange={(e) => updateField('height', e.target.value ? Number(e.target.value) : undefined)}
            className="h-8 text-xs bg-white"
          />
        </div>

        {/* BMI readonly */}
        <div>
          <label className="text-[11px] font-semibold text-slate-600 flex items-center mb-1">
            IMC Calculado (kg/m²)
          </label>
          <Input
            disabled
            value={vitalSigns.bmi || '-'}
            className="h-8 text-xs bg-slate-100 font-bold text-slate-800"
          />
        </div>
      </div>
    </div>
  );
}
