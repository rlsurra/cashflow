import { TipoOperacion, EstadoOperacion } from './types';

export const ESTADOS_VENTA: EstadoOperacion[] = [
  'prospecto',
  'en_negociacion',
  'reserva_firmada',
  'boleto_en_curso',
  'escritura_realizada',
];

export const ESTADOS_ALQUILER: EstadoOperacion[] = [
  'prospecto',
  'en_negociacion',
  'reserva_confirmada',
  'contrato_firmado',
];

export const ESTADOS_RENOVACION: EstadoOperacion[] = [
  'proxima_a_vencer',
  'en_negociacion',
  'firma_agendada',
  'renovado',
];

export const ESTADOS_TEMPORARIO: EstadoOperacion[] = [
  'consulta',
  'reserva_confirmada',
  'en_curso',
  'finalizado',
];

export const ESTADOS_POR_TIPO: Record<TipoOperacion, EstadoOperacion[]> = {
  venta: ESTADOS_VENTA,
  alquiler: ESTADOS_ALQUILER,
  renovacion: ESTADOS_RENOVACION,
  temporario: ESTADOS_TEMPORARIO,
};

export const PROBABILIDAD_POR_ESTADO: Record<EstadoOperacion, number> = {
  // Ventas
  prospecto: 10,
  en_negociacion: 30,
  reserva_firmada: 60,
  boleto_en_curso: 85,
  escritura_realizada: 100,
  // Alquileres
  reserva_confirmada: 70,
  contrato_firmado: 100,
  // Renovaciones
  proxima_a_vencer: 50,
  firma_agendada: 90,
  renovado: 100,
  // Temporarios
  consulta: 20,
  en_curso: 95,
  finalizado: 100,
};

export const LABEL_ESTADO: Record<EstadoOperacion, string> = {
  prospecto: 'Prospecto',
  en_negociacion: 'En Negociacion',
  reserva_firmada: 'Reserva Firmada',
  boleto_en_curso: 'Boleto en Curso',
  escritura_realizada: 'Escritura Realizada',
  reserva_confirmada: 'Reserva Confirmada',
  contrato_firmado: 'Contrato Firmado',
  proxima_a_vencer: 'Proxima a Vencer',
  firma_agendada: 'Firma Agendada',
  renovado: 'Renovado',
  consulta: 'Consulta',
  en_curso: 'En Curso',
  finalizado: 'Finalizado',
};

export const LABEL_TIPO: Record<TipoOperacion, string> = {
  venta: 'Venta',
  alquiler: 'Alquiler',
  renovacion: 'Renovacion',
  temporario: 'Temporario',
};

export const COLOR_TIPO: Record<TipoOperacion, string> = {
  venta: '#3b82f6',
  alquiler: '#10b981',
  renovacion: '#f59e0b',
  temporario: '#8b5cf6',
};

export const COLOR_ESTADO: Record<string, string> = {
  prospecto: '#94a3b8',
  en_negociacion: '#f59e0b',
  reserva_firmada: '#3b82f6',
  boleto_en_curso: '#8b5cf6',
  escritura_realizada: '#10b981',
  reserva_confirmada: '#3b82f6',
  contrato_firmado: '#10b981',
  proxima_a_vencer: '#f59e0b',
  firma_agendada: '#8b5cf6',
  renovado: '#10b981',
  consulta: '#94a3b8',
  en_curso: '#3b82f6',
  finalizado: '#10b981',
};

export const COMISION_DEFAULT: Record<TipoOperacion, number> = {
  venta: 3,
  alquiler: 100,
  renovacion: 50,
  temporario: 15,
};
