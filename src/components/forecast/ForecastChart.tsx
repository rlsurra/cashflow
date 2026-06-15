'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ForecastMensual, Moneda } from '@/lib/types';
import { COLOR_TIPO } from '@/lib/constants';

interface Props {
  data: ForecastMensual[];
  moneda: Moneda;
}

const formatLabel = (mes: string) => {
  const [y, m] = mes.split('-');
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  return `${meses[parseInt(m) - 1]} ${y.slice(2)}`;
};

const formatValue = (value: number, moneda: Moneda) => {
  if (moneda === 'USD') return `US$ ${value.toLocaleString('es-AR')}`;
  if (value >= 1000000) return `$ ${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$ ${(value / 1000).toFixed(0)}k`;
  return `$ ${value.toLocaleString('es-AR')}`;
};

export default function ForecastChart({ data, moneda }: Props) {
  const chartData = data.map((d) => ({
    ...d,
    mes: formatLabel(d.mes),
  }));

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">
        Ingresos Proyectados ({moneda})
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
          <YAxis
            tick={{ fontSize: 12 }}
            tickFormatter={(v) => formatValue(v, moneda)}
          />
          <Tooltip
            formatter={(value, name) => [
              formatValue(Number(value), moneda),
              String(name).charAt(0).toUpperCase() + String(name).slice(1),
            ]}
          />
          <Legend />
          <Bar dataKey="ventas" stackId="a" fill={COLOR_TIPO.venta} name="Ventas" />
          <Bar dataKey="alquileres" stackId="a" fill={COLOR_TIPO.alquiler} name="Alquileres" />
          <Bar dataKey="renovaciones" stackId="a" fill={COLOR_TIPO.renovacion} name="Renovaciones" />
          <Bar dataKey="temporarios" stackId="a" fill={COLOR_TIPO.temporario} name="Temporarios" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
