import { Dataset } from '../types';

export const SAMPLE_DATASETS: Dataset[] = [
  {
    id: 'ventas_marketing',
    name: 'Rendimiento de Ventas y Marketing (2025)',
    description: 'Relación mensual entre inversión en marketing digital, leads captados, ingresos generados y canales publicitarios predilectos.',
    columns: [
      { key: 'Mes', type: 'string', distinctCount: 12, sampleValues: ['Enero', 'Febrero', 'Marzo'] },
      { key: 'Ventas_USD', type: 'number', distinctCount: 12, sampleValues: [15000, 18500, 22000], min: 14000, max: 48000 },
      { key: 'Inversion_Marketing', type: 'number', distinctCount: 12, sampleValues: [1200, 1500, 2100], min: 1000, max: 4500 },
      { key: 'Leads_Nuevos', type: 'number', distinctCount: 12, sampleValues: [320, 480, 560], min: 300, max: 1250 },
      { key: 'Canal_Predominante', type: 'string', distinctCount: 3, sampleValues: ['Social', 'Google Search', 'LinkedIn'] },
    ],
    rows: [
      { Mes: 'Enero', Ventas_USD: 15200, Inversion_Marketing: 1200, Leads_Nuevos: 320, Canal_Predominante: 'Social' },
      { Mes: 'Febrero', Ventas_USD: 18400, Inversion_Marketing: 1500, Leads_Nuevos: 410, Canal_Predominante: 'Google Search' },
      { Mes: 'Marzo', Ventas_USD: 21900, Inversion_Marketing: 1800, Leads_Nuevos: 580, Canal_Predominante: 'Social' },
      { Mes: 'Abril', Ventas_USD: 24500, Inversion_Marketing: 2100, Leads_Nuevos: 640, Canal_Predominante: 'Google Search' },
      { Mes: 'Mayo', Ventas_USD: 31000, Inversion_Marketing: 2900, Leads_Nuevos: 890, Canal_Predominante: 'LinkedIn' },
      { Mes: 'Junio', Ventas_USD: 36800, Inversion_Marketing: 3200, Leads_Nuevos: 980, Canal_Predominante: 'LinkedIn' },
      { Mes: 'Julio', Ventas_USD: 34000, Inversion_Marketing: 3000, Leads_Nuevos: 910, Canal_Predominante: 'Google Search' },
      { Mes: 'Agosto', Ventas_USD: 38200, Inversion_Marketing: 3500, Leads_Nuevos: 1050, Canal_Predominante: 'Social' },
      { Mes: 'Septiembre', Ventas_USD: 41000, Inversion_Marketing: 3800, Leads_Nuevos: 1120, Canal_Predominante: 'LinkedIn' },
      { Mes: 'Octubre', Ventas_USD: 43500, Inversion_Marketing: 4000, Leads_Nuevos: 1180, Canal_Predominante: 'Google Search' },
      { Mes: 'Noviembre', Ventas_USD: 45000, Inversion_Marketing: 4100, Leads_Nuevos: 1210, Canal_Predominante: 'Social' },
      { Mes: 'Diciembre', Ventas_USD: 48900, Inversion_Marketing: 4500, Leads_Nuevos: 1350, Canal_Predominante: 'LinkedIn' },
    ]
  },
  {
    id: 'infraestructura_servidores',
    name: 'Métricas de Carga en Infraestructura (Servidores)',
    description: 'Estado de carga técnica e informática de tres servidores en la nube en diferentes horarios de un día laboral común.',
    columns: [
      { key: 'Hora', type: 'string', distinctCount: 8, sampleValues: ['00:00', '03:00', '06:00'] },
      { key: 'CPU_Pct', type: 'number', distinctCount: 24, sampleValues: [12.5, 45.0, 78.4], min: 5, max: 98 },
      { key: 'Memoria_GB', type: 'number', distinctCount: 24, sampleValues: [4.2, 8.5, 12.1], min: 2, max: 32 },
      { key: 'Peticiones_Seg', type: 'number', distinctCount: 24, sampleValues: [120, 840, 1500], min: 45, max: 4800 },
      { key: 'Servidor', type: 'string', distinctCount: 3, sampleValues: ['Servidor-A', 'Servidor-B', 'Servidor-C'] },
    ],
    rows: [
      // Servidor-A
      { Hora: '00:00', CPU_Pct: 15.2, Memoria_GB: 4.1, Peticiones_Seg: 120, Servidor: 'Servidor-A' },
      { Hora: '04:00', CPU_Pct: 12.0, Memoria_GB: 4.0, Peticiones_Seg: 95, Servidor: 'Servidor-A' },
      { Hora: '08:00', CPU_Pct: 45.8, Memoria_GB: 7.2, Peticiones_Seg: 850, Servidor: 'Servidor-A' },
      { Hora: '12:00', CPU_Pct: 78.4, Memoria_GB: 11.5, Peticiones_Seg: 2100, Servidor: 'Servidor-A' },
      { Hora: '16:00', CPU_Pct: 82.1, Memoria_GB: 12.4, Peticiones_Seg: 2450, Servidor: 'Servidor-A' },
      { Hora: '20:00', CPU_Pct: 62.3, Memoria_GB: 9.8, Peticiones_Seg: 1550, Servidor: 'Servidor-A' },
      // Servidor-B
      { Hora: '00:00', CPU_Pct: 35.1, Memoria_GB: 8.5, Peticiones_Seg: 450, Servidor: 'Servidor-B' },
      { Hora: '04:00', CPU_Pct: 22.4, Memoria_GB: 8.1, Peticiones_Seg: 210, Servidor: 'Servidor-B' },
      { Hora: '08:00', CPU_Pct: 58.9, Memoria_GB: 10.2, Peticiones_Seg: 1100, Servidor: 'Servidor-B' },
      { Hora: '12:00', CPU_Pct: 89.2, Memoria_GB: 14.8, Peticiones_Seg: 3200, Servidor: 'Servidor-B' },
      { Hora: '16:00', CPU_Pct: 91.5, Memoria_GB: 15.3, Peticiones_Seg: 3410, Servidor: 'Servidor-B' },
      { Hora: '20:00', CPU_Pct: 48.0, Memoria_GB: 11.2, Peticiones_Seg: 1320, Servidor: 'Servidor-B' },
      // Servidor-C
      { Hora: '00:00', CPU_Pct: 8.5, Memoria_GB: 2.1, Peticiones_Seg: 55, Servidor: 'Servidor-C' },
      { Hora: '04:00', CPU_Pct: 5.1, Memoria_GB: 2.0, Peticiones_Seg: 32, Servidor: 'Servidor-C' },
      { Hora: '08:00', CPU_Pct: 28.4, Memoria_GB: 3.8, Peticiones_Seg: 410, Servidor: 'Servidor-C' },
      { Hora: '12:00', CPU_Pct: 42.1, Memoria_GB: 5.1, Peticiones_Seg: 950, Servidor: 'Servidor-C' },
      { Hora: '16:00', CPU_Pct: 51.3, Memoria_GB: 6.2, Peticiones_Seg: 1200, Servidor: 'Servidor-C' },
      { Hora: '20:00', CPU_Pct: 30.6, Memoria_GB: 4.0, Peticiones_Seg: 680, Servidor: 'Servidor-C' },
    ]
  },
  {
    id: 'demografia_clientes',
    name: 'Distribución y Salud de Clientes por País',
    description: 'Cantidad de usuarios, volumen de ingresos anuales y porcentaje de cancelación (churn rate) segmentados globalmente.',
    columns: [
      { key: 'Pais', type: 'string', distinctCount: 7, sampleValues: ['España', 'México', 'Colombia'] },
      { key: 'Clientes_Activos', type: 'number', distinctCount: 7, sampleValues: [1200, 2400, 1600], min: 450, max: 4800 },
      { key: 'Ingresos_Anuales_kUSD', type: 'number', distinctCount: 7, sampleValues: [150, 280, 190], min: 55, max: 620 },
      { key: 'Churn_Rate_Pct', type: 'number', distinctCount: 7, sampleValues: [2.1, 4.5, 3.8], min: 1.2, max: 8.9 },
      { key: 'Region_Global', type: 'string', distinctCount: 2, sampleValues: ['Europa', 'LatAm'] },
    ],
    rows: [
      { Pais: 'México', Clientes_Activos: 4500, Ingresos_Anuales_kUSD: 540, Churn_Rate_Pct: 2.8, Region_Global: 'LatAm' },
      { Pais: 'España', Clientes_Activos: 3100, Ingresos_Anuales_kUSD: 480, Churn_Rate_Pct: 1.9, Region_Global: 'Europa' },
      { Pais: 'Colombia', Clientes_Activos: 2800, Ingresos_Anuales_kUSD: 310, Churn_Rate_Pct: 4.2, Region_Global: 'LatAm' },
      { Pais: 'Argentina', Clientes_Activos: 1900, Ingresos_Anuales_kUSD: 185, Churn_Rate_Pct: 6.5, Region_Global: 'LatAm' },
      { Pais: 'Chile', Clientes_Activos: 1500, Ingresos_Anuales_kUSD: 175, Churn_Rate_Pct: 3.1, Region_Global: 'LatAm' },
      { Pais: 'Perú', Clientes_Activos: 1100, Ingresos_Anuales_kUSD: 115, Churn_Rate_Pct: 4.8, Region_Global: 'LatAm' },
      { Pais: 'Alemania', Clientes_Activos: 2100, Ingresos_Anuales_kUSD: 390, Churn_Rate_Pct: 1.5, Region_Global: 'Europa' },
    ]
  },
  {
    id: 'salud_bienestar',
    name: 'Registro Diario de Hábitos y Salud',
    description: 'Monitoreo de actividad muscular, horas de descanso, alimentación e hidratación personal para análisis de calidad de vida.',
    columns: [
      { key: 'Dia_Semana', type: 'string', distinctCount: 7, sampleValues: ['Lunes', 'Martes', 'Miércoles'] },
      { key: 'Pasos_Diarios', type: 'number', distinctCount: 7, sampleValues: [8500, 10200, 7800], min: 5000, max: 14000 },
      { key: 'Calorias_Quemadas', type: 'number', distinctCount: 7, sampleValues: [2100, 2400, 1950], min: 1800, max: 2900 },
      { key: 'Horas_Sueno', type: 'number', distinctCount: 7, sampleValues: [7.5, 6.8, 8.0], min: 5.5, max: 8.5 },
      { key: 'Litros_Agua', type: 'number', distinctCount: 7, sampleValues: [2.0, 2.5, 1.8], min: 1.5, max: 3.2 },
    ],
    rows: [
      { Dia_Semana: 'Lunes', Pasos_Diarios: 8400, Calorias_Quemadas: 2050, Horas_Sueno: 6.5, Litros_Agua: 1.8 },
      { Dia_Semana: 'Martes', Pasos_Diarios: 11200, Calorias_Quemadas: 2480, Horas_Sueno: 7.2, Litros_Agua: 2.4 },
      { Dia_Semana: 'Miércoles', Pasos_Diarios: 9500, Calorias_Quemadas: 2200, Horas_Sueno: 7.0, Litros_Agua: 2.1 },
      { Dia_Semana: 'Jueves', Pasos_Diarios: 12400, Calorias_Quemadas: 2650, Horas_Sueno: 7.8, Litros_Agua: 2.8 },
      { Dia_Semana: 'Viernes', Pasos_Diarios: 10500, Calorias_Quemadas: 2340, Horas_Sueno: 6.1, Litros_Agua: 2.0 },
      { Dia_Semana: 'Sábado', Pasos_Diarios: 14100, Calorias_Quemadas: 2900, Horas_Sueno: 8.5, Litros_Agua: 3.2 },
      { Dia_Semana: 'Domingo', Pasos_Diarios: 6800, Calorias_Quemadas: 1850, Horas_Sueno: 8.2, Litros_Agua: 1.6 },
    ]
  }
];
