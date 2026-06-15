'use client';

import { useState } from 'react';
import MovimientosTable from '@/components/movimientos/MovimientosTable';
import RegistrarCobroForm from '@/components/movimientos/RegistrarCobroForm';

export default function MovimientosPage() {
  const [showForm, setShowForm] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Movimientos Reales</h1>
          <p className="text-sm text-slate-500 mt-1">Cobros registrados y comparacion vs proyectado</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
        >
          + Registrar Cobro
        </button>
      </div>

      <MovimientosTable />

      {showForm && <RegistrarCobroForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
