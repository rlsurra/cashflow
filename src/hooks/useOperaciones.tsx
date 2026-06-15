'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Operacion, MovimientoReal, EgresoFijo, ContratoAlquiler } from '@/lib/types';
import { operacionesMock } from '@/data/operaciones';
import { movimientosMock } from '@/data/movimientos';
import { egresosFijosMock } from '@/data/egresos';
import { contratosMock } from '@/data/contratos';
import { ESTADOS_POR_TIPO, PROBABILIDAD_POR_ESTADO } from '@/lib/constants';
import { calcularIngresoPonderado } from '@/lib/calculations';

interface OperacionesContextType {
  operaciones: Operacion[];
  movimientos: MovimientoReal[];
  egresos: EgresoFijo[];
  contratos: ContratoAlquiler[];
  agregarOperacion: (op: Omit<Operacion, 'id_operacion' | 'probabilidad' | 'ingreso_ponderado' | 'actualizado_en'>) => void;
  actualizarOperacion: (id: string, data: Partial<Operacion>) => void;
  avanzarEstado: (id: string) => void;
  agregarMovimiento: (mov: Omit<MovimientoReal, 'id_movimiento'>) => void;
  cajaARS: number;
  cajaUSD: number;
}

const OperacionesContext = createContext<OperacionesContextType | null>(null);

export function OperacionesProvider({ children }: { children: ReactNode }) {
  const [operaciones, setOperaciones] = useState<Operacion[]>(operacionesMock);
  const [movimientos, setMovimientos] = useState<MovimientoReal[]>(movimientosMock);
  const [egresos] = useState<EgresoFijo[]>(egresosFijosMock);
  const [contratos] = useState<ContratoAlquiler[]>(contratosMock);

  const cajaARS = 2800000;
  const cajaUSD = 15000;

  const agregarOperacion = (op: Omit<Operacion, 'id_operacion' | 'probabilidad' | 'ingreso_ponderado' | 'actualizado_en'>) => {
    const probabilidad = PROBABILIDAD_POR_ESTADO[op.estado] || 0;
    const nuevaOp: Operacion = {
      ...op,
      id_operacion: `${op.tipo[0].toUpperCase()}${String(operaciones.length + 1).padStart(3, '0')}`,
      probabilidad,
      ingreso_ponderado: calcularIngresoPonderado(op.comision_monto, probabilidad),
      actualizado_en: new Date().toISOString().split('T')[0],
    };
    setOperaciones((prev) => [...prev, nuevaOp]);
  };

  const actualizarOperacion = (id: string, data: Partial<Operacion>) => {
    setOperaciones((prev) =>
      prev.map((op) => {
        if (op.id_operacion !== id) return op;
        const updated = { ...op, ...data, actualizado_en: new Date().toISOString().split('T')[0] };
        if (data.estado) {
          updated.probabilidad = PROBABILIDAD_POR_ESTADO[data.estado] || op.probabilidad;
          updated.ingreso_ponderado = calcularIngresoPonderado(updated.comision_monto, updated.probabilidad);
        }
        return updated;
      })
    );
  };

  const avanzarEstado = (id: string) => {
    setOperaciones((prev) =>
      prev.map((op) => {
        if (op.id_operacion !== id) return op;
        const estados = ESTADOS_POR_TIPO[op.tipo];
        const currentIdx = estados.indexOf(op.estado);
        if (currentIdx < estados.length - 1) {
          const nuevoEstado = estados[currentIdx + 1];
          const nuevaProb = PROBABILIDAD_POR_ESTADO[nuevoEstado];
          return {
            ...op,
            estado: nuevoEstado,
            probabilidad: nuevaProb,
            ingreso_ponderado: calcularIngresoPonderado(op.comision_monto, nuevaProb),
            actualizado_en: new Date().toISOString().split('T')[0],
          };
        }
        return op;
      })
    );
  };

  const agregarMovimiento = (mov: Omit<MovimientoReal, 'id_movimiento'>) => {
    const nuevoMov: MovimientoReal = {
      ...mov,
      id_movimiento: `M${String(movimientos.length + 1).padStart(3, '0')}`,
    };
    setMovimientos((prev) => [...prev, nuevoMov]);
  };

  return (
    <OperacionesContext.Provider
      value={{
        operaciones,
        movimientos,
        egresos,
        contratos,
        agregarOperacion,
        actualizarOperacion,
        avanzarEstado,
        agregarMovimiento,
        cajaARS,
        cajaUSD,
      }}
    >
      {children}
    </OperacionesContext.Provider>
  );
}

export function useOperaciones() {
  const context = useContext(OperacionesContext);
  if (!context) {
    throw new Error('useOperaciones debe usarse dentro de OperacionesProvider');
  }
  return context;
}
