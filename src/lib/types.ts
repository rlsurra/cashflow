export type TipoOperacion = 'venta' | 'alquiler' | 'renovacion' | 'temporario';

export type EstadoVenta =
  | 'prospecto'
  | 'en_negociacion'
  | 'reserva_firmada'
  | 'boleto_en_curso'
  | 'escritura_realizada';

export type EstadoAlquiler =
  | 'prospecto'
  | 'en_negociacion'
  | 'reserva_confirmada'
  | 'contrato_firmado';

export type EstadoRenovacion =
  | 'proxima_a_vencer'
  | 'en_negociacion'
  | 'firma_agendada'
  | 'renovado';

export type EstadoTemporario =
  | 'consulta'
  | 'reserva_confirmada'
  | 'en_curso'
  | 'finalizado';

export type EstadoOperacion =
  | EstadoVenta
  | EstadoAlquiler
  | EstadoRenovacion
  | EstadoTemporario;

export type Moneda = 'USD' | 'ARS';

export interface Operacion {
  id_operacion: string;
  tipo: TipoOperacion;
  propiedad: string;
  precio: number;
  moneda: Moneda;
  comision_pct: number;
  comision_monto: number;
  estado: EstadoOperacion;
  probabilidad: number;
  ingreso_ponderado: number;
  fecha_estimada_cobro: string | null;
  responsable: string;
  observaciones: string;
  actualizado_en: string;
}

export type TipoMovimiento = 'ingreso' | 'egreso';

export interface MovimientoReal {
  id_movimiento: string;
  id_operacion: string | null;
  tipo: TipoMovimiento;
  fecha_real: string;
  monto: number;
  moneda: Moneda;
  caja_destino: string;
  facturado: boolean;
  observaciones: string;
}

export type FrecuenciaEgreso = 'mensual' | 'bimestral' | 'trimestral' | 'anual';

export interface EgresoFijo {
  id: string;
  concepto: string;
  categoria: string;
  monto: number;
  moneda: Moneda;
  frecuencia: FrecuenciaEgreso;
  periodo: string;
}

export type EstadoContrato = 'vigente' | 'proximo_a_vencer' | 'vencido';

export interface ContratoAlquiler {
  id: string;
  propiedad: string;
  precio_mensual: number;
  moneda: Moneda;
  fecha_vencimiento: string;
  estado: EstadoContrato;
}

export interface ForecastMensual {
  mes: string;
  ventas: number;
  alquileres: number;
  renovaciones: number;
  temporarios: number;
  egresos: number;
  neto: number;
  moneda: Moneda;
}

export interface ResumenPeriodo {
  periodo: string;
  bruto: number;
  ponderado: number;
  egresos: number;
  neto: number;
}
