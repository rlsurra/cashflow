import { Operacion, MovimientoReal, EgresoFijo, ForecastMensual, ResumenPeriodo, Moneda } from './types';

export function calcularIngresoPonderado(comision_monto: number, probabilidad: number): number {
  return comision_monto * (probabilidad / 100);
}

export function agruparPorMes(operaciones: Operacion[], moneda: Moneda): ForecastMensual[] {
  const meses: Record<string, ForecastMensual> = {};

  operaciones
    .filter((op) => op.moneda === moneda && op.fecha_estimada_cobro)
    .forEach((op) => {
      const mes = op.fecha_estimada_cobro!.substring(0, 7);
      if (!meses[mes]) {
        meses[mes] = { mes, ventas: 0, alquileres: 0, renovaciones: 0, temporarios: 0, egresos: 0, neto: 0, moneda };
      }
      switch (op.tipo) {
        case 'venta':
          meses[mes].ventas += op.ingreso_ponderado;
          break;
        case 'alquiler':
          meses[mes].alquileres += op.ingreso_ponderado;
          break;
        case 'renovacion':
          meses[mes].renovaciones += op.ingreso_ponderado;
          break;
        case 'temporario':
          meses[mes].temporarios += op.ingreso_ponderado;
          break;
      }
    });

  return Object.values(meses).sort((a, b) => a.mes.localeCompare(b.mes));
}

export function expandirEgresos(egresos: EgresoFijo[], moneda: Moneda, meses: string[]): Record<string, number> {
  const resultado: Record<string, number> = {};
  meses.forEach((m) => (resultado[m] = 0));

  egresos
    .filter((e) => e.moneda === moneda)
    .forEach((egreso) => {
      meses.forEach((mes, idx) => {
        let aplicar = false;
        switch (egreso.frecuencia) {
          case 'mensual':
            aplicar = true;
            break;
          case 'bimestral':
            aplicar = idx % 2 === 0;
            break;
          case 'trimestral':
            aplicar = idx % 3 === 0;
            break;
          case 'anual':
            aplicar = idx === 0;
            break;
        }
        if (aplicar) {
          resultado[mes] += egreso.monto;
        }
      });
    });

  return resultado;
}

export function calcularResumenPeriodo(
  operaciones: Operacion[],
  egresos: EgresoFijo[],
  moneda: Moneda,
  diasDesde: number,
  diasHasta: number,
  label: string,
  fechaBase?: Date
): ResumenPeriodo {
  const hoy = fechaBase || new Date();
  const desde = new Date(hoy);
  desde.setDate(desde.getDate() + diasDesde);
  const hasta = new Date(hoy);
  hasta.setDate(hasta.getDate() + diasHasta);

  const ops = operaciones.filter((op) => {
    if (op.moneda !== moneda || !op.fecha_estimada_cobro) return false;
    const fecha = new Date(op.fecha_estimada_cobro);
    return fecha >= desde && fecha <= hasta;
  });

  const bruto = ops.reduce((sum, op) => sum + op.comision_monto, 0);
  const ponderado = ops.reduce((sum, op) => sum + op.ingreso_ponderado, 0);

  const mesesEnPeriodo = Math.ceil((diasHasta - diasDesde) / 30);
  const egresosMensuales = egresos
    .filter((e) => e.moneda === moneda)
    .reduce((sum, e) => {
      switch (e.frecuencia) {
        case 'mensual': return sum + e.monto;
        case 'bimestral': return sum + e.monto / 2;
        case 'trimestral': return sum + e.monto / 3;
        case 'anual': return sum + e.monto / 12;
        default: return sum;
      }
    }, 0);

  const egresosTotal = egresosMensuales * mesesEnPeriodo;

  return {
    periodo: label,
    bruto,
    ponderado,
    egresos: egresosTotal,
    neto: ponderado - egresosTotal,
  };
}

export function calcularResumen306090(
  operaciones: Operacion[],
  egresos: EgresoFijo[],
  moneda: Moneda
): ResumenPeriodo[] {
  return [
    calcularResumenPeriodo(operaciones, egresos, moneda, 0, 30, '30 dias'),
    calcularResumenPeriodo(operaciones, egresos, moneda, 0, 60, '60 dias'),
    calcularResumenPeriodo(operaciones, egresos, moneda, 0, 90, '90 dias'),
  ];
}

export function calcularEgresosMensuales(egresos: EgresoFijo[], moneda: Moneda): number {
  return egresos
    .filter((e) => e.moneda === moneda)
    .reduce((sum, e) => {
      switch (e.frecuencia) {
        case 'mensual': return sum + e.monto;
        case 'bimestral': return sum + e.monto / 2;
        case 'trimestral': return sum + e.monto / 3;
        case 'anual': return sum + e.monto / 12;
        default: return sum;
      }
    }, 0);
}

export function calcularRunway(cajaDisponible: number, egresosMensuales: number): number {
  if (egresosMensuales <= 0) return Infinity;
  return cajaDisponible / egresosMensuales;
}

// KPIs
export function calcularForecastAccuracy(movimientos: MovimientoReal[], operaciones: Operacion[]): number {
  const cobrosVinculados = movimientos.filter((m) => m.tipo === 'ingreso' && m.id_operacion);
  if (cobrosVinculados.length === 0) return 0;

  let totalAccuracy = 0;
  cobrosVinculados.forEach((mov) => {
    const op = operaciones.find((o) => o.id_operacion === mov.id_operacion);
    if (op) {
      const accuracy = Math.min(mov.monto, op.comision_monto) / Math.max(mov.monto, op.comision_monto);
      totalAccuracy += accuracy * 100;
    }
  });

  return totalAccuracy / cobrosVinculados.length;
}

export function calcularDelayPromedio(movimientos: MovimientoReal[], operaciones: Operacion[]): number {
  const cobrosVinculados = movimientos.filter((m) => m.tipo === 'ingreso' && m.id_operacion);
  if (cobrosVinculados.length === 0) return 0;

  let totalDias = 0;
  let count = 0;
  cobrosVinculados.forEach((mov) => {
    const op = operaciones.find((o) => o.id_operacion === mov.id_operacion);
    if (op && op.fecha_estimada_cobro) {
      const fechaReal = new Date(mov.fecha_real);
      const fechaEstimada = new Date(op.fecha_estimada_cobro);
      const diffDias = Math.round((fechaReal.getTime() - fechaEstimada.getTime()) / (1000 * 60 * 60 * 24));
      totalDias += diffDias;
      count++;
    }
  });

  return count > 0 ? totalDias / count : 0;
}

export function calcularPctSinFecha(operaciones: Operacion[]): number {
  const activas = operaciones.filter((op) => !['escritura_realizada', 'contrato_firmado', 'renovado', 'finalizado'].includes(op.estado));
  if (activas.length === 0) return 0;
  const sinFecha = activas.filter((op) => !op.fecha_estimada_cobro);
  return (sinFecha.length / activas.length) * 100;
}

export function calcularConcentracion(operaciones: Operacion[]): { maxPct: number; propiedad: string } {
  const totalPonderado = operaciones.reduce((sum, op) => sum + op.ingreso_ponderado, 0);
  if (totalPonderado === 0) return { maxPct: 0, propiedad: '' };

  let maxPct = 0;
  let maxProp = '';
  operaciones.forEach((op) => {
    const pct = (op.ingreso_ponderado / totalPonderado) * 100;
    if (pct > maxPct) {
      maxPct = pct;
      maxProp = op.propiedad;
    }
  });

  return { maxPct, propiedad: maxProp };
}

// Alertas
export interface Alerta {
  tipo: 'warning' | 'danger' | 'info';
  mensaje: string;
  operacion?: string;
}

export function generarAlertas(operaciones: Operacion[]): Alerta[] {
  const alertas: Alerta[] = [];
  const hoy = new Date();

  operaciones.forEach((op) => {
    if (!op.fecha_estimada_cobro) {
      alertas.push({
        tipo: 'warning',
        mensaje: `Sin fecha estimada de cobro`,
        operacion: `${op.id_operacion} - ${op.propiedad}`,
      });
    }

    const actualizado = new Date(op.actualizado_en);
    const diffDias = Math.round((hoy.getTime() - actualizado.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDias > 7 && !['escritura_realizada', 'contrato_firmado', 'renovado', 'finalizado'].includes(op.estado)) {
      alertas.push({
        tipo: 'warning',
        mensaje: `No actualizada hace ${diffDias} dias`,
        operacion: `${op.id_operacion} - ${op.propiedad}`,
      });
    }
  });

  const concentracion = calcularConcentracion(operaciones);
  if (concentracion.maxPct > 35) {
    alertas.push({
      tipo: 'danger',
      mensaje: `Concentracion del ${concentracion.maxPct.toFixed(0)}% en una sola operacion: ${concentracion.propiedad}`,
    });
  }

  const egresosMensualesARS = 2550000; // hardcoded for mock
  const forecast30ARS = operaciones
    .filter((op) => {
      if (op.moneda !== 'ARS' || !op.fecha_estimada_cobro) return false;
      const fecha = new Date(op.fecha_estimada_cobro);
      const en30 = new Date(hoy);
      en30.setDate(en30.getDate() + 30);
      return fecha >= hoy && fecha <= en30;
    })
    .reduce((sum, op) => sum + op.ingreso_ponderado, 0);

  if (forecast30ARS < egresosMensualesARS) {
    alertas.push({
      tipo: 'danger',
      mensaje: `Forecast ARS 30d ($${(forecast30ARS / 1000).toFixed(0)}k) no cubre egresos mensuales ($${(egresosMensualesARS / 1000).toFixed(0)}k)`,
    });
  }

  return alertas;
}

export function calcularDesvioMonto(montoReal: number, montoProyectado: number): { absoluto: number; porcentaje: number } {
  const absoluto = montoReal - montoProyectado;
  const porcentaje = montoProyectado !== 0 ? (absoluto / montoProyectado) * 100 : 0;
  return { absoluto, porcentaje };
}

export function calcularDesvioTiming(fechaReal: string, fechaEstimada: string | null): number | null {
  if (!fechaEstimada) return null;
  const real = new Date(fechaReal);
  const estimada = new Date(fechaEstimada);
  return Math.round((real.getTime() - estimada.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatMoney(amount: number, moneda: Moneda): string {
  if (moneda === 'USD') {
    return `US$ ${amount.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }
  return `$ ${amount.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}
