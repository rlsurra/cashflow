'use client';

import { useState } from 'react';
import OperacionesTable from '@/components/pipeline/OperacionesTable';
import OperacionForm from '@/components/pipeline/OperacionForm';

export default function PipelinePage() {
  const [showForm, setShowForm] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pipeline de Operaciones</h1>
          <p className="text-sm text-slate-500 mt-1">Operaciones activas con estado y proyeccion de ingreso</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Nueva Operacion
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <OperacionesTable />
      </div>

      {showForm && <OperacionForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
