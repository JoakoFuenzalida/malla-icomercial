export const categories = {
  ciencias_basicas: { name: "Ciencias Básicas", color: "#7f1d1d", dot: "#fca5a5" },
  modelamiento_op: { name: "Modelamiento y Operaciones", color: "#7c2d12", dot: "#fb923c" },
  economia_finanzas: { name: "Economía y Finanzas", color: "#78350f", dot: "#fbbf24" },
  gestion_org: { name: "Gestión y Organizaciones", color: "#064e3b", dot: "#34d399" },
  sistemas_datos: { name: "TI, Sistemas y Datos", color: "#1e3a8a", dot: "#60a5fa" },
  talleres_proy: { name: "Talleres y Proyectos", color: "#1e3a5f", dot: "#38bdf8" },
  practica: { name: "Prácticas", color: "#115e59", dot: "#2dd4bf" },
  formacion: { name: "Formación Fundamental", color: "#1f2937", dot: "#9ca3af" },
  ingles: { name: "Programa Inglés", color: "#4c1d95", dot: "#a78bfa" },
  optativos: { name: "Optativos de Especialidad", color: "#581c87", dot: "#c084fc" },
};

export const courses = [
  // - Semestre 1 (20 cr) -
  { id: "MAT1001", name: "Fundamentos de Matemáticas para Ingeniería", credits: 6, semester: 1, category: "ciencias_basicas", prerequisites: [] },
  { id: "EII1101", name: "Introducción a la Ingeniería Industrial", credits: 6, semester: 1, category: "gestion_org", prerequisites: [] },
  { id: "EII1150", name: "Comunicación 1: Comprensión del Discurso Escrito", credits: 3, semester: 1, category: "talleres_proy", prerequisites: [] },
  { id: "EII1151", name: "Perspectivas de Desarrollo Profesional del Ing. Industrial", credits: 3, semester: 1, category: "talleres_proy", prerequisites: [] },
  { id: "ICR010", name: "Antropología Cristiana", credits: 2, semester: 1, category: "formacion", prerequisites: [] },

  // - Semestre 2 (20 cr) -
  { id: "MAT1002", name: "Cálculo Diferencial e Integral", credits: 6, semester: 2, category: "ciencias_basicas", prerequisites: ["MAT1001"] },
  { id: "EII110", name: "Introducción al Modelamiento Discreto", credits: 5, semester: 2, category: "modelamiento_op", prerequisites: ["EII1101"] },
  { id: "EII147", name: "Introducción a las Tecnologías de la Información", credits: 5, semester: 2, category: "sistemas_datos", prerequisites: ["EII1101"] },
  { id: "ICR020", name: "Ética Cristiana", credits: 2, semester: 2, category: "formacion", prerequisites: [] },
  { id: "FF1", name: "Formación Fundamental 1", credits: 2, semester: 2, category: "formacion", prerequisites: [] },

  // - Semestre 3 (20 cr) -
  { id: "FIS1002", name: "Física para Ingeniería", credits: 5, semester: 3, category: "ciencias_basicas", prerequisites: ["MAT1002"] },
  { id: "MAT1003", name: "Cálculo en Varias Variables", credits: 4, semester: 3, category: "ciencias_basicas", prerequisites: ["MAT1002"] },
  { id: "EII2110", name: "Métodos de Investigación", credits: 3, semester: 3, category: "modelamiento_op", prerequisites: ["EII1101"] },
  { id: "EII210", name: "Arquitectura de Sistemas de Software", credits: 5, semester: 3, category: "sistemas_datos", prerequisites: ["EII147"] },
  { id: "EII2150", name: "Taller de Trabajo en Equipo", credits: 3, semester: 3, category: "talleres_proy", prerequisites: ["EII1151"] },

  // - Semestre 4 (20 cr) -
  { id: "EIE2211", name: "Electromagnetismo", credits: 4, semester: 4, category: "ciencias_basicas", prerequisites: ["FIS1002"] },
  { id: "EIQ2210", name: "Introducción a la Termodinámica", credits: 4, semester: 4, category: "ciencias_basicas", prerequisites: ["MAT1002"] },
  { id: "MAT1004", name: "Álgebra Lineal", credits: 4, semester: 4, category: "ciencias_basicas", prerequisites: ["MAT1001"] },
  { id: "EII301", name: "Fundamentos de Modelos Probabilísticos", credits: 4, semester: 4, category: "modelamiento_op", prerequisites: ["EII110"] },
  { id: "EII2250", name: "Comunicación 2: Estrategias de Redacción Profesional", credits: 2, semester: 4, category: "talleres_proy", prerequisites: ["EII1150"] },
  { id: "ING9001", name: "Inglés 1", credits: 2, semester: 4, category: "ingles", prerequisites: [] },

  // - Semestre 5 (20 cr) -
  { id: "EIQ3110", name: "Termodinámica Aplicada", credits: 4, semester: 5, category: "ciencias_basicas", prerequisites: ["EIQ2210"] },
  { id: "EII3110", name: "Modelos para Sistemas Dinámicos", credits: 4, semester: 5, category: "modelamiento_op", prerequisites: ["MAT1003"] },
  { id: "EII353", name: "Inferencia Estadística", credits: 4, semester: 5, category: "modelamiento_op", prerequisites: ["EII2110", "EII301"] },
  { id: "EII3160", name: "Pensamiento Sistémico", credits: 4, semester: 5, category: "gestion_org", prerequisites: [], orPrerequisites: [["EII2110", "EII301"]] },
  { id: "FF2", name: "Formación Fundamental 2", credits: 2, semester: 5, category: "formacion", prerequisites: [] },
  { id: "ING9002", name: "Inglés 2", credits: 2, semester: 5, category: "ingles", prerequisites: ["ING9001"] },

  // - Semestre 6 (20 cr) -
  { id: "EIE3211", name: "Sistemas de Generación, Transporte y Distribución de Energía Eléctrica", credits: 4, semester: 6, category: "ciencias_basicas", prerequisites: ["EIE2211"] },
  { id: "EII400", name: "Optimización Lineal", credits: 4, semester: 6, category: "modelamiento_op", prerequisites: ["MAT1004"] },
  { id: "EII320", name: "Análisis Económico 1", credits: 4, semester: 6, category: "economia_finanzas", prerequisites: ["EII301"] },
  { id: "EII3230", name: "Teoría de la Org. y del Comportamiento Humano", credits: 4, semester: 6, category: "gestion_org", prerequisites: ["EII3160"] },
  { id: "FF3", name: "Formación Fundamental 3", credits: 2, semester: 6, category: "formacion", prerequisites: [] },
  { id: "ING9003", name: "Inglés 3", credits: 2, semester: 6, category: "ingles", prerequisites: ["ING9002"] },

  // - Semestre 7 (20 cr) -
  { id: "EII410", name: "Investigación de Operaciones", credits: 4, semester: 7, category: "modelamiento_op", prerequisites: ["EII400"] },
  { id: "EII420", name: "Análisis Económico 2", credits: 4, semester: 7, category: "economia_finanzas", prerequisites: ["EII320"] },
  { id: "EII4131", name: "Formulación y Evaluación de Proyectos", credits: 4, semester: 7, category: "economia_finanzas", prerequisites: ["EII320"] },
  { id: "EII4130", name: "Dirección y Control Estratégico", credits: 3, semester: 7, category: "gestion_org", prerequisites: ["EII3230"] },
  { id: "EII4132", name: "Industria y Organizaciones", credits: 3, semester: 7, category: "gestion_org", prerequisites: ["EII3160"] },
  { id: "ING9004", name: "Inglés 4", credits: 2, semester: 7, category: "ingles", prerequisites: ["ING9003"] },

  // - Semestre 8 (20 cr) -
  { id: "EII4220", name: "Introducción a Data Science", credits: 4, semester: 8, category: "sistemas_datos", prerequisites: ["EII210", "EII353"] },
  { id: "EII435", name: "Gestión Contable y Presupuestaria", credits: 4, semester: 8, category: "economia_finanzas", prerequisites: ["EII320", "EII420"] },
  { id: "EII4230", name: "Marketing", credits: 4, semester: 8, category: "gestion_org", prerequisites: ["EII4130"] },
  { id: "EII595", name: "Modelamiento de Procesos y Sistemas", credits: 5, semester: 8, category: "sistemas_datos", prerequisites: ["EII210", "EII4132"] },
  { id: "EII4250", name: "Taller de Creatividad e Innovación", credits: 3, semester: 8, category: "talleres_proy", prerequisites: ["EII3230"] },

  // - Semestre 9 (20 cr) -
  { id: "EII520", name: "Planificación de Operaciones", credits: 4, semester: 9, category: "modelamiento_op", prerequisites: ["EII410"] },
  { id: "EII5120", name: "Simulación", credits: 4, semester: 9, category: "modelamiento_op", prerequisites: ["EII353", "EII400"] },
  { id: "EII5130", name: "Dirección de Proyectos", credits: 3, semester: 9, category: "gestion_org", prerequisites: ["EII4131"] },
  { id: "EII610", name: "Gestión de Servicios", credits: 4, semester: 9, category: "gestion_org", prerequisites: ["EII4130"] },
  { id: "EII5140", name: "Gestión de la Información y del Conocimiento", credits: 3, semester: 9, category: "sistemas_datos", prerequisites: ["EII595"] },
  { id: "EII5150", name: "Taller de Comunicación Ejecutiva", credits: 2, semester: 9, category: "talleres_proy", prerequisites: ["EII2250", "EII4132"] },

  // - Semestre 10 (20 cr) -
  { id: "EII5220", name: "Logística", credits: 4, semester: 10, category: "modelamiento_op", prerequisites: ["EII410"] },
  { id: "EII593", name: "Ingeniería Financiera", credits: 4, semester: 10, category: "economia_finanzas", prerequisites: ["EII435"] },
  { id: "EII5260", name: "Proyecto de Ingeniería Industrial 1", credits: 6, semester: 10, category: "talleres_proy", prerequisites: ["EII5130", "PRAC3"], orPrerequisites: [["EII520", "EII5140"]] },
  { id: "OPT1", name: "Optativo de Especialidad 1", credits: 3, semester: 10, category: "optativos", prerequisites: [] },
  { id: "OPT2", name: "Optativo de Especialidad 2", credits: 3, semester: 10, category: "optativos", prerequisites: [] },

  // - Semestre 11 (20 cr) -
  { id: "EII6160", name: "Proyecto de Ingeniería Industrial 2", credits: 8, semester: 11, category: "talleres_proy", prerequisites: ["EII5260"] },
  { id: "DER544", name: "Derecho Empresarial y Ambiental", credits: 3, semester: 11, category: "gestion_org", prerequisites: ["EII4230"] },
  { id: "OPT3", name: "Optativo de Especialidad 3", credits: 3, semester: 11, category: "optativos", prerequisites: [] },
  { id: "OPT4", name: "Optativo de Especialidad 4", credits: 3, semester: 11, category: "optativos", prerequisites: [] },
  { id: "OPT5", name: "Optativo de Especialidad 5", credits: 3, semester: 11, category: "optativos", prerequisites: [] },

  // - Prácticas (Hitos por créditos acumulados) -
  { id: "PRAC1", name: "Práctica 1: Nivel Básico", credits: 0, semester: 0, category: "practica", prerequisites: [], requiredCredits: 15 },
  { id: "PRAC2", name: "Práctica 2: Nivel Intermedio", credits: 0, semester: 0, category: "practica", prerequisites: [], requiredCredits: 95 },
  { id: "PRAC3", name: "Práctica 3: Nivel Profesional", credits: 0, semester: 0, category: "practica", prerequisites: [], requiredCredits: 125 },
];

export const TOTAL_CREDITS = 220;
export const TOTAL_SEMESTERS = 11;
