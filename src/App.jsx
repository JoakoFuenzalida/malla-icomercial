import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import * as icomData from "./data/courses";
import * as iciData from "./data/ici-courses";
import * as eiiData from "./data/eii-courses";
import html2canvas from "html2canvas";
import "./App.css";

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI"];

const CAREERS = {
  icom: {
    name: "Ingeniería Comercial",
    short: "Ing. Comercial",
    data: icomData,
  },
  ici: {
    name: "Ingeniería Civil Informática",
    short: "Ing. Civil Informática",
    data: iciData,
  },
  eii: {
    name: "Ingeniería Civil Industrial",
    short: "Ing. Civil Industrial",
    data: eiiData,
  },
};

function getDirectPrereqs(course) {
  return [
    ...(course.prerequisites || []),
    ...((course.orPrerequisites || []).flat()),
  ];
}

function getDependent(courseId, allCourses) {
  const deps = new Set();
  function collect(id) {
    for (const c of allCourses) {
      if (getDirectPrereqs(c).includes(id) && !deps.has(c.id)) {
        deps.add(c.id);
        collect(c.id);
      }
    }
  }
  collect(courseId);
  return deps;
}

function getPrereqChain(courseId, allCourses) {
  const chain = new Set();
  const course = allCourses.find((c) => c.id === courseId);
  if (!course) return chain;
  function collect(prereqs) {
    for (const pid of prereqs) {
      if (!chain.has(pid)) {
        chain.add(pid);
        const parent = allCourses.find((c) => c.id === pid);
        if (parent) collect(getDirectPrereqs(parent));
      }
    }
  }
  collect(getDirectPrereqs(course));
  return chain;
}

// Removes normally-approved courses whose prerequisites or credit milestones
// are no longer met, while keeping convalidated courses intact.
function pruneInvalidApproved(nextApproved, nextConvalidated, allCourses) {
  let changed = true;
  while (changed) {
    changed = false;
    const totalCreds = allCourses
      .filter((c) => nextApproved.has(c.id) || nextConvalidated.has(c.id))
      .reduce((sum, c) => sum + c.credits, 0);
    for (const c of allCourses) {
      if (nextApproved.has(c.id)) {
        const reqsMet = c.prerequisites.every((p) => nextApproved.has(p) || nextConvalidated.has(p));
        const orReqsMet = (c.orPrerequisites || []).every((group) =>
          group.some((p) => nextApproved.has(p) || nextConvalidated.has(p))
        );
        const creditsMet = !c.requiredCredits || totalCreds >= c.requiredCredits;
        if (!reqsMet || !orReqsMet || !creditsMet) {
          nextApproved.delete(c.id);
          changed = true;
        }
      }
    }
  }
}

function TutorialIntro({ onNext, onSkip }) {
  const [active, setActive] = useState(null);

  const anchors = {
    sigla: { x: 70, y: 86, accent: "#7594cb", hx: 18, hy: 78, hw: 64, hh: 18 },
    numero: { x: 175, y: 86, accent: "#7594cb", hx: 170, hy: 78, hw: 22, hh: 22 },
    prereq: { x: 70, y: 154, accent: "#fbbf24", hx: 18, hy: 146, hw: 22, hh: 22 },
    creditos: { x: 175, y: 154, accent: "#22c55e", hx: 158, hy: 146, hw: 36, hh: 18 },
  };

  const labels = {
    sigla: { side: "left", top: 78 },
    numero: { side: "right", top: 78 },
    prereq: { side: "left", top: 146 },
    creditos: { side: "right", top: 146 },
  };

  return (
    <>
      <span className="tut-step-label">Paso 1 de 5</span>
      <h2 className="tutorial-title">Bienvenido a la Malla Interactiva</h2>
      <p className="tutorial-desc">Cada asignatura se representa con un recuadro como este. Pasa el mouse por las etiquetas o el recuadro para descubrir cada elemento.</p>

      <div className="tut-stage-wrapper">
        <div className="tut-intro-stage">
          <div
          className={`tut-intro-label tut-intro-label-left ${active === "sigla" ? "is-active" : ""}`}
          style={{ top: 78 }}
          onMouseEnter={() => setActive("sigla")}
          onMouseLeave={() => setActive(null)}
        >
          Sigla Asignatura
        </div>
        <div
          className={`tut-intro-label tut-intro-label-right ${active === "numero" ? "is-active" : ""}`}
          style={{ top: 78 }}
          onMouseEnter={() => setActive("numero")}
          onMouseLeave={() => setActive(null)}
        >
          Número Asignatura
        </div>
        <div
          className={`tut-intro-label tut-intro-label-left ${active === "prereq" ? "is-active" : ""}`}
          style={{ top: 146 }}
          onMouseEnter={() => setActive("prereq")}
          onMouseLeave={() => setActive(null)}
        >
          Prerrequisitos
        </div>
        <div
          className={`tut-intro-label tut-intro-label-right ${active === "creditos" ? "is-active" : ""}`}
          style={{ top: 146 }}
          onMouseEnter={() => setActive("creditos")}
          onMouseLeave={() => setActive(null)}
        >
          Créditos SCT
        </div>

        <div className="tut-intro-card">
          <div className="tut-intro-card-top">
            <span
              className={`tut-intro-sigla ${active === "sigla" ? "is-active" : ""}`}
              onMouseEnter={() => setActive("sigla")}
              onMouseLeave={() => setActive(null)}
            >
              XXX1234
            </span>
            <span
              className={`tut-intro-num ${active === "numero" ? "is-active" : ""}`}
              onMouseEnter={() => setActive("numero")}
              onMouseLeave={() => setActive(null)}
            >
              1
            </span>
          </div>
          <div className="tut-intro-name">Nombre de la Asignatura</div>
          <div className="tut-intro-card-bot">
            <span
              className={`tut-intro-prereq ${active === "prereq" ? "is-active" : ""}`}
              onMouseEnter={() => setActive("prereq")}
              onMouseLeave={() => setActive(null)}
            >
              0
            </span>
            <span
              className={`tut-intro-cr ${active === "creditos" ? "is-active" : ""}`}
              onMouseEnter={() => setActive("creditos")}
              onMouseLeave={() => setActive(null)}
            >
              4 cr
            </span>
          </div>
        </div>

        <svg className="tut-intro-svg" viewBox="0 0 600 236" preserveAspectRatio="none">
          {Object.keys(anchors).map((key) => {
            const isActive = active === key;
            const c = anchors[key];
            const onLeft = labels[key].side === "left";
            const sigloX1 = onLeft ? 170 : 430;
            const sigloX2 = onLeft ? 195 : 405;
            const yCoord = labels[key].top + 9;
            return (
              <g key={key} opacity={active && !isActive ? 0.25 : 1} style={{ transition: "opacity .2s" }}>
                <line
                  x1={sigloX1}
                  y1={yCoord}
                  x2={sigloX2}
                  y2={yCoord}
                  stroke={isActive ? c.accent : "#7e8aa3"}
                  strokeWidth={isActive ? 2 : 1.5}
                  style={{ transition: "stroke .2s, stroke-width .2s" }}
                />
                <circle
                  cx={onLeft ? 167 : 433}
                  cy={yCoord}
                  r={isActive ? 4 : 3}
                  fill={isActive ? c.accent : "#7e8aa3"}
                  style={{ transition: "fill .2s, r .2s" }}
                />
              </g>
            );
          })}
        </svg>
        </div>
      </div>

      <div className="tut-info-box">
        <p>Haz click en un ramo para marcarlo como aprobado. Los ramos bloqueados se liberan automáticamente al cumplir sus prerrequisitos.</p>
      </div>

      <div className="tutorial-nav">
        <button className="tutorial-btn tut-btn-rounded" onClick={onNext}>Siguiente</button>
        <button className="tutorial-skip" onClick={onSkip}>Saltar</button>
      </div>
    </>
  );
}

function TutorialRuta({ onNext, onBack }) {
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setHighlighted(true);
      const timeout = setTimeout(() => setHighlighted(false), 1600);
      return () => clearTimeout(timeout);
    }, 4000);
    setHighlighted(true);
    const firstTimeout = setTimeout(() => setHighlighted(false), 1600);
    return () => { clearInterval(interval); clearTimeout(firstTimeout); };
  }, []);

  return (
    <>
      <span className="tut-step-label">Paso 2 de 5</span>
      <h2 className="tutorial-title">Modo Ruta</h2>
      <p className="tutorial-desc">Visualiza el camino académico de cada asignatura. Entiende las dependencias y requisitos con un solo vistazo.</p>

      <div className="tut-demo-grid">
        <div className="tut-demo-col">
          <div className={`tut-demo-card tut-card-aprobado ${highlighted ? "tut-hl-prereq" : ""}`} style={{ "--cat-color": "#7c2d12" }}>
            <div className="tut-demo-card-line"></div>
            <div className="tut-demo-top">
              <span className="tut-demo-code">RAMO A</span>
              <span className="tut-demo-num">1</span>
            </div>
            <div className="tut-demo-name">Ramo Anterior</div>
            <div className="tut-demo-bottom">
              <div className="tut-demo-dots"></div>
              <span className="tut-demo-cr">4 cr</span>
            </div>
          </div>
          <span className="tut-demo-label">Aprobado</span>
        </div>

        <div className="tut-demo-col">
          <div className={`tut-demo-card ${highlighted ? "tut-hl-prereq" : ""}`} style={{ "--cat-color": "#7c2d12" }}>
            <div className="tut-demo-top">
              <span className="tut-demo-code">RAMO B</span>
              <span className="tut-demo-num">5</span>
            </div>
            <div className="tut-demo-name">Prerrequisito Directo</div>
            <div className="tut-demo-bottom">
              <div className="tut-demo-dots"><span></span></div>
              <span className="tut-demo-cr">4 cr</span>
            </div>
          </div>
          <span className="tut-demo-label">Prerrequisito</span>
        </div>

        <div className="tut-demo-col">
          <div className={`tut-demo-card ${highlighted ? "tut-hl-selected" : ""}`} style={{ "--cat-color": "#9a3412" }}>
            <div className="tut-demo-top">
              <span className="tut-demo-code">RAMO C</span>
              <span className="tut-demo-num">12</span>
            </div>
            <div className="tut-demo-name">Ramo Seleccionado</div>
            <div className="tut-demo-bottom">
              <div className="tut-demo-dots"><span></span></div>
              <span className="tut-demo-cr">4 cr</span>
            </div>
            <div className={`tut-cursor ${highlighted ? "tut-cursor-in" : ""}`}>
              <span className="material-symbols-outlined" style={{ fontSize: 28 }}>near_me</span>
            </div>
          </div>
          <span className="tut-demo-label tut-demo-label-sel">Seleccionado</span>
        </div>

        <div className="tut-demo-col">
          <div className={`tut-demo-card tut-card-locked ${highlighted ? "tut-hl-dep" : ""}`}>
            <div className="tut-demo-top">
              <span className="tut-demo-code">RAMO D</span>
              <span className="tut-demo-num tut-num-locked">20</span>
            </div>
            <div className="tut-demo-name-locked">Ramo Siguiente</div>
            <div className="tut-demo-lock-icon"><span className="material-symbols-outlined" style={{ fontSize: 14 }}>lock</span></div>
            <div className="tut-demo-bottom">
              <div className="tut-demo-dots"><span></span></div>
              <span className="tut-demo-cr">4 cr</span>
            </div>
          </div>
          <span className="tut-demo-label">Dependiente</span>
        </div>

        <div className="tut-demo-col">
          <div className={`tut-demo-card tut-card-locked ${highlighted ? "tut-hl-dim" : ""}`}>
            <div className="tut-demo-top">
              <span className="tut-demo-code">RAMO E</span>
              <span className="tut-demo-num tut-num-locked">8</span>
            </div>
            <div className="tut-demo-name-locked">Otro Ramo</div>
            <div className="tut-demo-bottom">
              <div className="tut-demo-dots"></div>
              <span className="tut-demo-cr">4 cr</span>
            </div>
          </div>
          <span className="tut-demo-label">Atenuado</span>
        </div>
      </div>

      <div className="tut-info-box">
        <p>Al pasar el mouse por un ramo, se resaltan sus <strong className="tut-text-gold">prerrequisitos </strong> y <strong className="tut-text-blue">dependientes </strong>. Los aprobados se muestran tachados. Los no relacionados se atenúan.</p>
      </div>

      <div className="tutorial-nav">
        <button className="tutorial-btn tut-btn-rounded" onClick={onNext}>Siguiente</button>
        <button className="tutorial-skip" onClick={onBack}>Volver</button>
      </div>
    </>
  );
}

function TutorialDragDrop({ onNext, onBack }) {
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setHighlighted(true);
      const timeout = setTimeout(() => setHighlighted(false), 2000);
      return () => clearTimeout(timeout);
    }, 4000);
    setHighlighted(true);
    const firstTimeout = setTimeout(() => setHighlighted(false), 2000);
    return () => { clearInterval(interval); clearTimeout(firstTimeout); };
  }, []);

  return (
    <>
      <span className="tut-step-label">Paso 3 de 5</span>
      <h2 className="tutorial-title">Mi Planificador</h2>
      <p className="tutorial-desc">Arrastra y suelta ramos entre semestres para armar tu horario ideal.</p>

      <div className="tut-demo-grid" style={{ gap: '2rem', padding: '1.5rem 0', justifyContent: 'center' }}>
        <div className="tut-demo-col" style={{ alignItems: 'center' }}>
          <span className="tut-demo-label" style={{ marginBottom: 8 }}>Semestre 3</span>
          <div className={`tut-demo-card tut-drag-anim ${highlighted ? "dragging" : ""}`} style={{ "--cat-color": "#4f46e5", zIndex: 10, position: 'relative' }}>
            <div className="tut-demo-top">
              <span className="tut-demo-code">RAMO X</span>
            </div>
            <div className="tut-demo-name">Arrastrame</div>
            <div className="tut-demo-bottom">
              <span className="tut-demo-cr">4 cr</span>
            </div>
          </div>
        </div>

        <div className="tut-demo-col" style={{ alignItems: 'center' }}>
          <span className="tut-demo-label" style={{ marginBottom: 8 }}>Semestre 4</span>
          <div className="tut-drop-zone">
            Suéltalo aquí
          </div>
        </div>
      </div>

      <div className="tut-info-box">
        <p>Tus cambios se guardan automáticamente. Cambia a <strong className="tut-text-gold">Malla Oficial</strong> cuando quieras ver el orden original dictado por la universidad.</p>
      </div>

      <div className="tutorial-nav">
        <button className="tutorial-btn tut-btn-rounded" onClick={onNext}>Siguiente</button>
        <button className="tutorial-skip" onClick={onBack}>Volver</button>
      </div>
    </>
  );
}

function TutorialExtraSemester({ onNext, onBack }) {
  return (
    <>
      <span className="tut-step-label">Paso 4 de 5</span>
      <h2 className="tutorial-title">Extender Malla</h2>
      <p className="tutorial-desc">Si te atrasas o tomas menos carga académica, puedes agregar semestres extra al final de tu malla y arrastrar ramos libremente hacia ellos.</p>
      
      <div className="tut-info-box" style={{ marginTop: '1rem', backgroundColor: 'rgba(34, 197, 94, 0.1)', borderColor: '#22c55e', color: 'var(--text-primary)' }}>
        <p>Busca el botón <strong style={{ color: '#22c55e' }}>+ Semestre</strong> verde a la derecha (solo visible en <strong>Mi Planificador</strong>).</p>
      </div>
      
      <div className="tutorial-nav">
        <button className="tutorial-btn tut-btn-rounded" onClick={onNext}>Siguiente</button>
        <button className="tutorial-skip" onClick={onBack}>Volver</button>
      </div>
    </>
  );
}

function TutorialConvalidar({ onClose, onBack }) {
  const [convalidatedDemo, setConvalidatedDemo] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setConvalidatedDemo((prev) => !prev);
    }, 2000);
    setConvalidatedDemo(true);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <span className="tut-step-label">Paso 5 de 5</span>
      <h2 className="tutorial-title">Convalidar Ramos</h2>
      <p className="tutorial-desc">¿Te convalidaron asignaturas de otra carrera o universidad? Activa el Modo Convalidar para marcar ramos sin necesitar sus prerrequisitos.</p>

      <div className="tut-demo-grid" style={{ gap: '2rem', padding: '1rem 0', justifyContent: 'center' }}>
        <div className="tut-demo-col" style={{ alignItems: 'center' }}>
          <div className={`tut-demo-card ${convalidatedDemo ? "tut-card-convalidated" : "tut-card-locked tut-card-conv-ready"}`} style={{ "--cat-color": "#78350f" }}>
            {convalidatedDemo && <div className="tut-demo-card-line tut-demo-card-line-teal"></div>}
            <div className="tut-demo-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span className="tut-demo-code">ICA3214</span>
                {convalidatedDemo && <span className="card-conv-badge">CONV</span>}
              </div>
              <span className={`tut-demo-num ${convalidatedDemo ? "" : "tut-num-locked"}`}>33</span>
            </div>
            <div className={convalidatedDemo ? "tut-demo-name" : "tut-demo-name-locked"}>Finanzas 1</div>
            {!convalidatedDemo && (
              <div className="tut-demo-lock-icon" style={{ color: '#2dd4bf' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>lock_open</span>
              </div>
            )}
            <div className="tut-demo-bottom">
              <div className="tut-demo-dots"><span></span><span></span></div>
              <span className="tut-demo-cr">4 cr</span>
            </div>
          </div>
          <span className="tut-demo-label" style={{ color: convalidatedDemo ? '#2dd4bf' : undefined }}>
            {convalidatedDemo ? "Convalidado" : "Bloqueado"}
          </span>
        </div>
      </div>

      <div className="tut-info-box" style={{ backgroundColor: 'rgba(13, 148, 136, 0.12)', borderColor: '#14b8a6', color: 'var(--text-primary)' }}>
        <p>Usa el botón <strong style={{ color: '#2dd4bf' }}>Convalidar</strong> en la barra superior. Los ramos convalidados suman créditos, llevan la etiqueta <strong>CONV</strong> y desbloquean los ramos siguientes.</p>
      </div>

      <div className="tutorial-nav">
        <button className="tutorial-btn tut-btn-rounded" style={{ backgroundColor: '#0d9488' }} onClick={onClose}>¡Empezar a planificar!</button>
        <button className="tutorial-skip" onClick={onBack}>Volver</button>
      </div>
    </>
  );
}

function CareerSelector({ onSelect }) {
  return (
    <div className="app career-page">
      <div className="career-selector">
        <p className="career-welcome">Bienvenido a la</p>
        <h1 className="career-main-title">Malla Interactiva PUCV</h1>
        <p className="career-hero">Visualiza tu avance, explora prerrequisitos y planifica tu camino académico de forma interactiva.</p>

        <p className="career-subtitle">Selecciona tu carrera</p>
        <div className="career-cards">
          <button className="career-card" style={{ "--cat-color": "#b45309" }} onClick={() => onSelect("icom")}>
            <span className="career-card-num material-symbols-outlined">trending_up</span>
            <span className="card-code">ICA</span>
            <div className="card-name">Ingeniería Comercial</div>
            <div className="card-bottom">
              <div className="card-prereqs"></div>
              <span className="card-credits">{CAREERS.icom.data.TOTAL_CREDITS} cr</span>
            </div>
          </button>
          <button className="career-card" style={{ "--cat-color": "#1d4ed8" }} onClick={() => onSelect("ici")}>
            <span className="career-card-num material-symbols-outlined">terminal</span>
            <span className="card-code">ICI</span>
            <div className="card-name">Ingeniería Civil Informática</div>
            <div className="card-bottom">
              <div className="card-prereqs"></div>
              <span className="card-credits">{CAREERS.ici.data.TOTAL_CREDITS} cr</span>
            </div>
          </button>
          <button className="career-card" style={{ "--cat-color": "#c2410c" }} onClick={() => onSelect("eii")}>
            <span className="career-card-num material-symbols-outlined">engineering</span>
            <span className="card-code">EII</span>
            <div className="card-name">Ingeniería Civil Industrial</div>
            <div className="card-bottom">
              <div className="card-prereqs"></div>
              <span className="card-credits">{CAREERS.eii.data.TOTAL_CREDITS} cr</span>
            </div>
          </button>
        </div>

        <div className="career-features">
          <div className="career-feature">
            <span className="material-symbols-outlined career-feature-icon">check_circle</span>
            <span>Marca ramos aprobados y mira tu progreso</span>
          </div>
          <div className="career-feature">
            <span className="material-symbols-outlined career-feature-icon">route</span>
            <span>Visualiza prerrequisitos y dependencias</span>
          </div>
          <div className="career-feature">
            <span className="material-symbols-outlined career-feature-icon">lock_open</span>
            <span>Descubre qué ramos se desbloquean</span>
          </div>
        </div>

        <p className="pc-recommendation">
          Para una mejor experiencia visual, te recomendamos visitar esta página desde un computador.
        </p>
      </div>
      <p className="career-disclaimer">
        Este sitio no es una página oficial de la Pontificia Universidad Católica de Valparaíso ni está afiliado a ella de ninguna forma. Es un proyecto independiente creado por estudiantes con fines informativos y de apoyo académico. La información de las mallas curriculares puede contener errores, estar incompleta o desactualizada. Para información oficial, consulta siempre los canales institucionales de la universidad.
      </p>
      <footer className="footer career-footer">
        <div className="footer-content">
          <div className="career-footer-links">
            <a href="https://forms.gle/SDN1WiiGTe5BkNo3A" target="_blank" rel="noopener noreferrer" className="career-footer-link">
              <span className="material-symbols-outlined">add_circle</span>
              Solicita tu carrera
            </a>
            <span className="career-footer-sep">|</span>
            <a href="https://github.com/JoakoFuenzalida/malla-icomercial/discussions" target="_blank" rel="noopener noreferrer" className="career-footer-link">
              <span className="material-symbols-outlined">chat</span>
              Tienes ideas o dudas? Te escuchamos
            </a>
          </div>
          <span className="footer-copy">
            Hecho por <a href="https://github.com/JoakoFuenzalida" target="_blank" rel="noopener noreferrer" className="footer-link">Estudiante Ing. Civil Informática PUCV</a>
          </span>
        </div>
      </footer>
    </div>
  );
}

function MallaApp({ careerKey, careerConfig, onSelectCareer, onGoHome, readOnlyData, sharedPlanId }) {
  const { courses, categories, TOTAL_CREDITS, TOTAL_SEMESTERS } = careerConfig.data;
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const optCourses = useMemo(() => courses.filter((c) => c.semester === 0 && c.category !== "practica"), [courses]);
  const practicaCourses = useMemo(() => courses.filter((c) => c.semester === 0 && c.category === "practica"), [courses]);
  const courseNum = useMemo(() => {
    const map = {};
    courses.forEach((c, i) => { map[c.id] = i + 1; });
    return map;
  }, [courses]);

  const [approved, setApproved] = useState(() => {
    if (readOnlyData) return new Set(readOnlyData.approved);
    try {
      const saved = localStorage.getItem(`malla-${careerKey}-approved`);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [convalidated, setConvalidated] = useState(() => {
    if (readOnlyData) return new Set(readOnlyData.convalidated || []);
    try {
      const saved = localStorage.getItem(`malla-${careerKey}-convalidated`);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });
  
  const [plannedSemesters, setPlannedSemesters] = useState(() => {
    if (readOnlyData) return readOnlyData.plannedSemesters || {};
    try {
      const saved = localStorage.getItem(`malla-${careerKey}-planned`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [extraSemesters, setExtraSemesters] = useState(() => {
    if (readOnlyData && readOnlyData.extraSemesters) return readOnlyData.extraSemesters;
    try {
      const saved = localStorage.getItem(`malla-${careerKey}-extraSemesters`);
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  const displaySemesters = TOTAL_SEMESTERS + extraSemesters;
  const numYears = Math.ceil(displaySemesters / 2);

  const isShared = !!readOnlyData;
  const isReadOnly = isShared && !readOnlyData.editable;
  const [shareEditable, setShareEditable] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareId, setShareId] = useState("");
  const [shareStatus, setShareStatus] = useState(null); // null, 'loading', 'success', 'error'
  const [isPlannerMode, setIsPlannerMode] = useState(true);
  const [convalidateMode, setConvalidateMode] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [showRoute, setShowRoute] = useState(false);
  const [showEaster, setShowEaster] = useState(false);
  const rutaBtnRef = useRef(null);
  const convalidateBtnRef = useRef(null);
  const modeToggleRef = useRef(null);
  const addSemBtnRef = useRef(null);
  const [rutaBtnRect, setRutaBtnRect] = useState(null);
  const [convalidateBtnRect, setConvalidateBtnRect] = useState(null);
  const [modeToggleRect, setModeToggleRect] = useState(null);
  const [addSemBtnRect, setAddSemBtnRect] = useState(null);

  const [tutorialStep, setTutorialStep] = useState(() => {
    try {
      return localStorage.getItem("malla-tutorial-seen") ? -1 : 0;
    } catch {
      return 0;
    }
  });

  const [showMobileWarning, setShowMobileWarning] = useState(() => {
    try {
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
      const seen = localStorage.getItem("malla-mobile-seen");
      return isMobile && !seen;
    } catch {
      return false;
    }
  });

  const closeMobileWarning = () => {
    setShowMobileWarning(false);
    try {
      localStorage.setItem("malla-mobile-seen", "1");
    } catch {}
  };

  useEffect(() => {
    function updateRect() {
      if (rutaBtnRef.current) {
        const r = rutaBtnRef.current.getBoundingClientRect();
        setRutaBtnRect({ top: r.top, left: r.left, width: r.width, height: r.height });
      }
      if (convalidateBtnRef.current) {
        const c = convalidateBtnRef.current.getBoundingClientRect();
        setConvalidateBtnRect({ top: c.top, left: c.left, width: c.width, height: c.height });
      }
      if (modeToggleRef.current) {
        const m = modeToggleRef.current.getBoundingClientRect();
        setModeToggleRect({ top: m.top, left: m.left, width: m.width, height: m.height });
      }
      if (addSemBtnRef.current) {
        const a = addSemBtnRef.current.getBoundingClientRect();
        setAddSemBtnRect({ top: a.top, left: a.left, width: a.width, height: a.height });
      }
    }
    setTimeout(updateRect, 100);
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect);
    return () => {
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect);
    };
  }, [tutorialStep]);

  const closeTutorial = useCallback(() => {
    setTutorialStep(-1);
    localStorage.setItem("malla-tutorial-seen", "1");
  }, []);

  const openTutorial = useCallback(() => setTutorialStep(0), []);

  const persist = useCallback((nextApproved, nextPlanned, nextConvalidated) => {
    if (isReadOnly) return;
    if (nextApproved !== undefined) {
      setApproved(nextApproved);
      if (!isShared) localStorage.setItem(`malla-${careerKey}-approved`, JSON.stringify([...nextApproved]));
    }
    if (nextPlanned !== undefined) {
      setPlannedSemesters(nextPlanned);
      if (!isShared) localStorage.setItem(`malla-${careerKey}-planned`, JSON.stringify(nextPlanned));
    }
    if (nextConvalidated !== undefined) {
      setConvalidated(nextConvalidated);
      if (!isShared) localStorage.setItem(`malla-${careerKey}-convalidated`, JSON.stringify([...nextConvalidated]));
    }
  }, [careerKey, isReadOnly, isShared]);

  const handleExportImage = async () => {
    const element = document.querySelector(".main-content");
    if (!element) return;
    try {
      const canvas = await html2canvas(element, { backgroundColor: "#0f172a", scale: 2 });
      const link = document.createElement("a");
      link.download = `planificacion-${careerKey}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (e) {
      console.error("Error al exportar imagen", e);
      alert("Hubo un error al exportar la imagen.");
    }
  };

  const handleShare = async () => {
    if (!shareId.trim()) return;
    setShareStatus("loading");
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: shareId,
          careerKey,
          approved: [...approved],
          convalidated: [...convalidated],
          plannedSemesters,
          editable: shareEditable,
          extraSemesters
        })
      });
      const data = await res.json();
      if (data.success) {
        setShareStatus("success");
      } else {
        setShareStatus("error");
      }
    } catch (e) {
      setShareStatus("error");
    }
  };

  const isPassed = useCallback(
    (courseId) => approved.has(courseId) || convalidated.has(courseId),
    [approved, convalidated]
  );

  const approvedCredits = useMemo(
    () => courses.filter((c) => isPassed(c.id)).reduce((sum, c) => sum + c.credits, 0),
    [isPassed, courses]
  );

  const isAvailable = useCallback(
    (course) => {
      const reqsMet = course.prerequisites.every((p) => isPassed(p));
      const orReqsMet = (course.orPrerequisites || []).every((group) => group.some((p) => isPassed(p)));
      const creditsMet = !course.requiredCredits || approvedCredits >= course.requiredCredits;
      return reqsMet && orReqsMet && creditsMet;
    },
    [isPassed, approvedCredits]
  );

  const toggleCourse = useCallback(
    (course) => {
      if (isReadOnly) return;
      if (convalidateMode) {
        const nextConv = new Set(convalidated);
        const nextApp = new Set(approved);
        if (nextConv.has(course.id)) {
          nextConv.delete(course.id);
          pruneInvalidApproved(nextApp, nextConv, courses);
        } else {
          nextConv.add(course.id);
          nextApp.delete(course.id);
        }
        persist(nextApp, undefined, nextConv);
        return;
      }

      if (convalidated.has(course.id)) {
        const nextConv = new Set(convalidated);
        const nextApp = new Set(approved);
        nextConv.delete(course.id);
        pruneInvalidApproved(nextApp, nextConv, courses);
        persist(nextApp, undefined, nextConv);
        return;
      }

      const nextApp = new Set(approved);
      if (nextApp.has(course.id)) {
        nextApp.delete(course.id);
        pruneInvalidApproved(nextApp, convalidated, courses);
      } else {
        if (!isAvailable(course)) return;
        nextApp.add(course.id);
      }
      persist(nextApp, undefined, undefined);
    },
    [isReadOnly, convalidateMode, convalidated, approved, persist, isAvailable, courses]
  );

  const moveCourse = useCallback((courseId, targetSemester) => {
    if (isReadOnly) return;
    setPlannedSemesters(prev => {
      const next = { ...prev };
      if (targetSemester) {
        next[courseId] = targetSemester;
      } else {
        delete next[courseId];
      }
      if (!isShared) localStorage.setItem(`malla-${careerKey}-planned`, JSON.stringify(next));
      return next;
    });
  }, [careerKey, isReadOnly, isShared]);

  const resetPlanning = useCallback(() => {
    setPlannedSemesters({});
    setExtraSemesters(0);
    localStorage.removeItem(`malla-${careerKey}-planned`);
    localStorage.removeItem(`malla-${careerKey}-extraSemesters`);
  }, [careerKey]);

  const handleAddSemester = () => {
    if (isReadOnly) return;
    setExtraSemesters(prev => {
      const next = prev + 1;
      if (!isShared) localStorage.setItem(`malla-${careerKey}-extraSemesters`, next.toString());
      return next;
    });
  };

  const handleRemoveSemester = () => {
    if (isReadOnly) return;
    setExtraSemesters(prev => {
      const next = Math.max(0, prev - 1);
      if (!isShared) localStorage.setItem(`malla-${careerKey}-extraSemesters`, next.toString());
      return next;
    });
  };

  const toggleCourseGroup = useCallback(
    (groupCourses, maxSem) => {
      const nextApp = new Set(approved);
      const nextConv = new Set(convalidated);
      const allDone = groupCourses.length > 0 && groupCourses.every((c) => nextApp.has(c.id) || nextConv.has(c.id));
      if (allDone) {
        for (const c of groupCourses) {
          nextApp.delete(c.id);
          nextConv.delete(c.id);
        }
        pruneInvalidApproved(nextApp, nextConv, courses);
        persist(nextApp, undefined, nextConv);
      } else {
        for (const c of courses) {
          const targetSem = plannedSemesters[c.id] || c.semester;
          if (targetSem > 0 && targetSem <= maxSem && !nextConv.has(c.id)) {
            nextApp.add(c.id);
          }
        }
        persist(nextApp, undefined, undefined);
      }
    },
    [approved, convalidated, persist, courses, plannedSemesters]
  );

  const markSemester = useCallback(
    (sem) => {
      const semCourses = courses.filter((c) => (plannedSemesters[c.id] || c.semester) === sem);
      toggleCourseGroup(semCourses, sem);
    },
    [courses, plannedSemesters, toggleCourseGroup]
  );

  const markYear = useCallback(
    (year) => {
      const s1 = year * 2 - 1;
      const s2 = year * 2;
      const yearCourses = courses.filter((c) => {
        const s = plannedSemesters[c.id] || c.semester;
        return s === s1 || s === s2;
      });
      toggleCourseGroup(yearCourses, s2);
    },
    [courses, plannedSemesters, toggleCourseGroup]
  );

  const clearAll = useCallback(() => persist(new Set(), {}, new Set()), [persist]);

  const approvedCount = useMemo(
    () => courses.filter((c) => isPassed(c.id)).length,
    [isPassed, courses]
  );
  const totalCourses = courses.length;
  const pct = Math.round((approvedCredits / TOTAL_CREDITS) * 100);

  const activeHover = showRoute ? hovered : null;

  const hoveredPrereqs = useMemo(
    () => (activeHover ? getPrereqChain(activeHover, courses) : new Set()),
    [activeHover, courses]
  );
  const hoveredDeps = useMemo(
    () => (activeHover ? getDependent(activeHover, courses) : new Set()),
    [activeHover, courses]
  );

  const semesters = useMemo(() => {
    const map = {};
    for (let s = 1; s <= displaySemesters; s++) map[s] = [];
    for (const c of courses) {
      const targetSem = isPlannerMode ? (plannedSemesters[c.id] || c.semester) : c.semester;
      if (targetSem > 0 && map[targetSem]) {
        map[targetSem].push(c);
      }
    }
    return map;
  }, [courses, displaySemesters, plannedSemesters, isPlannerMode]);

  function isSemAllDone(sem) {
    return semesters[sem] && semesters[sem].length > 0 && semesters[sem].every((c) => isPassed(c.id));
  }

  function isYearAllDone(year) {
    const s1 = year * 2 - 1;
    const s2 = year * 2;
    const items = [...(semesters[s1] || []), ...(semesters[s2] || [])];
    return items.length > 0 && items.every((c) => isPassed(c.id));
  }

  function renderCard(course) {
    const cat = categories[course.category];
    const isApproved = approved.has(course.id);
    const isConvalidated = convalidated.has(course.id);
    const available = isAvailable(course);
    const isHovered = activeHover === course.id;
    const isPrereq = hoveredPrereqs.has(course.id);
    const isDep = hoveredDeps.has(course.id);
    const dimmed = activeHover && !isHovered && !isPrereq && !isDep;

    let status = "locked";
    if (isConvalidated) status = "convalidated";
    else if (isApproved) status = "approved";
    else if (available) status = "available";
    
    const isMoved = !!plannedSemesters[course.id];

    return (
      <div
        key={course.id}
        draggable={isPlannerMode && !isReadOnly}
        onDragStart={(e) => {
          if (!isPlannerMode || isReadOnly) {
            e.preventDefault();
            return;
          }
          e.dataTransfer.setData("courseId", course.id);
          e.dataTransfer.effectAllowed = "move";
        }}
        className={`card card-${status} ${(convalidateMode && status === "locked") ? "card-convalidate-target" : ""} ${(isMoved && isPlannerMode) ? "card-moved" : ""} ${isHovered ? "card-hovered" : ""} ${isPrereq ? "card-prereq-highlight" : ""} ${isDep ? "card-dep-highlight" : ""} ${dimmed ? "card-dimmed" : ""}`}
        style={{ "--cat-color": cat.color }}
        onClick={() => toggleCourse(course)}
        onMouseEnter={() => setHovered(course.id)}
        onMouseLeave={() => setHovered(null)}
      >
        {status === "locked" && (
          <div className="card-lock">
            <span className="material-symbols-outlined">{convalidateMode ? "lock_open" : "lock"}</span>
          </div>
        )}
        <span className="card-num">{courseNum[course.id]}</span>
        <div className="card-code-row">
          <span className="card-code">{course.id}</span>
          {isConvalidated && <span className="card-conv-badge">CONV</span>}
        </div>
        <div className="card-name">{course.name}</div>
        <div className="card-bottom">
          <div className="card-prereqs">
            {course.prerequisites.map((pid) => (
              <span key={pid} className="card-prereq-num">{courseNum[pid]}</span>
            ))}
            {(course.orPrerequisites || []).map((group) => (
              <span
                key={group.join("-")}
                className="card-prereq-num card-prereq-or"
                title={`Requiere aprobar uno: ${group.join(" o ")}`}
              >
                {group.map((pid) => courseNum[pid]).join("/")}
              </span>
            ))}
            {course.requiredCredits && (
              <span className="card-req-credits" title={`Requiere ${course.requiredCredits} créditos acumulados`}>
                ≥{course.requiredCredits}cr
              </span>
            )}
          </div>
          <span className="card-credits">{course.category === "practica" ? "Hito" : `${course.credits} cr`}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="header-text">
            <h1><button className="header-home" onClick={onGoHome}>Malla Interactiva</button></h1>
          </div>
          <div className="header-right">
            <div className="dropdown-wrapper" ref={dropdownRef}>
              <button className="btn btn-dropdown btn-carreras" onClick={() => setDropdownOpen((v) => !v)}>
                <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: "middle", marginRight: 2 }}>school</span>
                Carreras
                <span className="material-symbols-outlined dropdown-arrow" style={{ fontSize: 14, verticalAlign: "middle", marginLeft: 2 }}>
                  {dropdownOpen ? "expand_less" : "expand_more"}
                </span>
              </button>
              {dropdownOpen && (
                <div className="dropdown-menu">
                  {Object.entries(CAREERS).map(([key, career]) => (
                    <button
                      key={key}
                      className={`dropdown-item ${key === careerKey ? "dropdown-item-active" : ""}`}
                      onClick={() => { onSelectCareer(key); setDropdownOpen(false); }}
                    >
                      {career.name}
                      {key === careerKey && <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="tooltip-wrapper">
              <button
                ref={rutaBtnRef}
                className={`btn btn-route ${showRoute ? "btn-route-on" : ""}`}
                onClick={() => setShowRoute((v) => !v)}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: "middle", marginRight: 2 }}>route</span>
                {showRoute ? " Ruta ON" : " Ruta OFF"}
              </button>
              <span className="tooltip">Al pasar el mouse sobre un ramo, resalta sus prerequisitos y dependientes</span>
            </div>
            {!isReadOnly && (
              <div className="tooltip-wrapper">
                <button
                  ref={convalidateBtnRef}
                  className={`btn btn-convalidate ${convalidateMode ? "btn-convalidate-on" : ""}`}
                  onClick={() => setConvalidateMode((v) => !v)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: "middle", marginRight: 2 }}>
                    {convalidateMode ? "verified" : "assignment_turned_in"}
                  </span>
                  {convalidateMode ? " Convalidar ON" : " Convalidar"}
                </button>
                <span className="tooltip">Marca ramos convalidados sin necesidad de cumplir sus prerrequisitos</span>
              </div>
            )}
            <button className="btn btn-clear" onClick={clearAll}>
              <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: "middle", marginRight: 2 }}>delete</span>
              Limpiar todo
            </button>
            <button className="btn btn-help" onClick={openTutorial} title="Ver tutorial">?</button>
            <button className="btn btn-clear" style={{ backgroundColor: '#2563eb', color: 'white', borderColor: '#2563eb' }} onClick={handleExportImage}>
              <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: "middle", marginRight: 2 }}>image</span>
              Pantallazo
            </button>
            {!isShared && (
              <button className="btn btn-clear" style={{ backgroundColor: '#16a34a', color: 'white', borderColor: '#16a34a' }} onClick={() => { setShareModalOpen(true); setShareStatus(null); setShareEditable(false); }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: "middle", marginRight: 2 }}>share</span>
                Compartir
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">
        {isShared && (
          <div className="readonly-banner">
            <span>
              {isReadOnly 
                ? <>Estás viendo una planificación compartida de <strong>{sharedPlanId}</strong> (Modo Solo Lectura).</>
                : <>Estás explorando la planificación compartida de <strong>{sharedPlanId}</strong>. ¡Puedes modificarla sin afectar el original!</>
              }
            </span>
            <button className="btn" onClick={onGoHome} style={{ marginLeft: '1rem', backgroundColor: 'white', color: 'var(--accent)', borderColor: 'white', fontWeight: 'bold' }}>Volver al Inicio</button>
          </div>
        )}
        {convalidateMode && !isReadOnly && (
          <div className="convalidate-banner">
            <span>
              <strong>Modo Convalidar activo:</strong> haz click en cualquier ramo (incluso bloqueados) para marcarlo o desmarcarlo como convalidado sin cumplir prerrequisitos.
            </span>
            <button className="btn convalidate-banner-btn" onClick={() => setConvalidateMode(false)}>
              Listo
            </button>
          </div>
        )}
        <div className="dashboard-header">
          <div className="dashboard-left">
            <h2 className="dashboard-title">{careerConfig.name}</h2>
            <div className="mode-toggle-wrapper">
              <div className="mode-toggle" ref={modeToggleRef}>
                <button className={`mode-toggle-btn ${!isPlannerMode ? 'active' : ''}`} onClick={() => setIsPlannerMode(false)}>
                  Malla Oficial
                </button>
                <button className={`mode-toggle-btn ${isPlannerMode ? 'active' : ''}`} onClick={() => {
                  setIsPlannerMode(true);
                  if (tutorialStep === 2) {
                     setTutorialStep(-1);
                     localStorage.setItem("malla-tutorial-seen", "1");
                  }
                }}>
                  Mi Planificador
                </button>
              </div>
              {isPlannerMode && Object.keys(plannedSemesters).length > 0 && (
                <button className="btn btn-clear" style={{ padding: "4px 8px" }} onClick={resetPlanning}>
                  Restablecer orden
                </button>
              )}
            </div>
          </div>
          <div className="dashboard-right" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'nowrap', justifyContent: 'flex-end' }}>
            {isPlannerMode && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'nowrap' }}>
                <button ref={addSemBtnRef} className="btn" style={{ padding: "6px 12px", backgroundColor: "rgba(34, 197, 94, 0.15)", border: "1px solid #22c55e", color: "#22c55e", fontWeight: "600" }} onClick={handleAddSemester}>
                  + Semestre
                </button>
                {extraSemesters > 0 && (
                  <button className="btn" style={{ padding: "6px 12px", backgroundColor: "rgba(245, 158, 11, 0.15)", border: "1px solid #f59e0b", color: "#f59e0b", fontWeight: "600" }} onClick={handleRemoveSemester}>
                    - Semestre
                  </button>
                )}
              </div>
            )}
            <div className="progress-inline">
              <div className="progress-info">
                <span className="progress-text">{approvedCredits} / {TOTAL_CREDITS} Créditos</span>
                <span className="progress-sep">|</span>
                <span className="progress-text">{approvedCount} / {totalCourses} ramos</span>
                <span className="progress-pct">{pct}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="legend">
          {Object.entries(categories).map(([key, cat]) => (
            <div className="legend-item" key={key}>
              <span className="legend-dot" style={{ backgroundColor: cat.dot }} />
              <span className="legend-text">{cat.name}</span>
            </div>
          ))}
        </div>

        <div className="malla-scroll">
          <div className="malla-wrapper">
            <div className="year-row" style={{ gridTemplateColumns: `repeat(${displaySemesters}, minmax(85px, 1fr))` }}>
              {Array.from({ length: numYears }, (_, i) => i + 1).map((y) => {
                const s2 = y * 2;
                const span = s2 <= displaySemesters ? 2 : 1;
                return (
                  <button
                    key={y}
                    className={`year-btn ${isYearAllDone(y) ? "year-btn-active" : ""}`}
                    style={{ gridColumn: `span ${span}` }}
                    onClick={() => markYear(y)}
                  >
                    Año {y}
                  </button>
                );
              })}
            </div>
            <div className="malla-grid" style={{ gridTemplateColumns: `repeat(${displaySemesters}, minmax(85px, 1fr))` }}>
              {Array.from({ length: displaySemesters }, (_, i) => i + 1).map((sem) => (
                <div 
                  className="semester-col" 
                  key={sem}
                  onDragOver={(e) => {
                    if (isPlannerMode) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    if (!isPlannerMode) return;
                    e.preventDefault();
                    const courseId = e.dataTransfer.getData("courseId");
                    if (courseId) moveCourse(courseId, sem);
                  }}
                >
                  <button
                    className={`semester-btn ${isSemAllDone(sem) ? "semester-btn-active" : ""}`}
                    onClick={() => markSemester(sem)}
                  >
                    Sem {ROMAN[sem] || sem}
                  </button>
                  <div className="semester-cards">
                    {semesters[sem] && semesters[sem].map((course) => renderCard(course))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {[
          { items: optCourses, title: "Asignaturas Optativas" },
          { items: practicaCourses, title: "Prácticas Profesionales" },
        ].map(({ items, title }) => {
          const visible = items.filter(c => !(isPlannerMode && plannedSemesters[c.id]));
          if (visible.length === 0) return null;
          return (
            <div
              key={title}
              className="optativos-section"
              onDragOver={(e) => {
                if (isPlannerMode) e.preventDefault();
              }}
              onDrop={(e) => {
                if (!isPlannerMode) return;
                e.preventDefault();
                const courseId = e.dataTransfer.getData("courseId");
                const belongsHere = items.some(c => c.id === courseId);
                if (belongsHere && courseId) {
                  moveCourse(courseId, null);
                }
              }}
            >
              <div className="optativos-header">
                <span>{title}</span>
              </div>
              <div className="optativos-row">
                {visible.map((course) => renderCard(course))}
              </div>
            </div>
          );
        })}
      </main>

      <footer className="footer malla-footer">
        <div className="footer-content">
          <div className="career-footer-links">
            <a href="https://forms.gle/SDN1WiiGTe5BkNo3A" target="_blank" rel="noopener noreferrer" className="career-footer-link">
              <span className="material-symbols-outlined">add_circle</span>
              Solicita tu carrera
            </a>
            <span className="career-footer-sep">|</span>
            <a href="https://github.com/JoakoFuenzalida/malla-icomercial/discussions" target="_blank" rel="noopener noreferrer" className="career-footer-link">
              <span className="material-symbols-outlined">chat</span>
              Tienes ideas o dudas? Te escuchamos
            </a>
          </div>
          <span className="footer-copy malla-footer-career">{careerConfig.name} PUCV</span>
          <span className="footer-copy">
            Hecho por <a href="https://github.com/JoakoFuenzalida" target="_blank" rel="noopener noreferrer" className="footer-link">Estudiante Ing. Civil Informática PUCV</a>
            <button className="easter-trigger" onClick={() => setShowEaster(true)} aria-label="Easter egg">♥</button>
          </span>
        </div>
      </footer>

      {showEaster && (
        <div className="easter-overlay" onClick={() => setShowEaster(false)}>
          <div className="easter-hearts">
            {Array.from({ length: 20 }).map((_, i) => (
              <span key={i} className="easter-heart" style={{ "--i": i, "--x": Math.random() * 100, "--d": 2 + Math.random() * 4 }}>♥</span>
            ))}
          </div>
          <div className="easter-modal" onClick={(e) => e.stopPropagation()}>
            <p className="easter-for">Para ti, Sofi</p>
            <p className="easter-msg">Esta plataforma la hice pensando en ti. Sigue echándole ganas a la U que vas increíble. Estoy orgulloso de ti.</p>
            <p className="easter-sign">Con cariño, Joako ♥</p>
            <button className="easter-close" onClick={() => setShowEaster(false)}>Cerrar</button>
          </div>
        </div>
      )}

      {tutorialStep === 1 && rutaBtnRect && (
        <div
          className="tutorial-ruta-highlight"
          style={{
            top: rutaBtnRect.top,
            left: rutaBtnRect.left,
            width: rutaBtnRect.width,
            height: rutaBtnRect.height,
          }}
        >
          <button className="btn btn-route" onClick={(e) => { e.stopPropagation(); setShowRoute((v) => !v); }}>
            <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: "middle", marginRight: 2 }}>route</span>
            {showRoute ? " Ruta ON" : " Ruta OFF"}
          </button>
          <div className="tutorial-arrow-indicator">
            <span className="tutorial-arrow-text">Activa aquí el modo Ruta</span>
          </div>
        </div>
      )}

      {tutorialStep === 2 && modeToggleRect && (
        <div
          className="tutorial-ruta-highlight"
          style={{
            top: modeToggleRect.top,
            left: modeToggleRect.left,
            width: modeToggleRect.width,
            height: modeToggleRect.height,
            borderRadius: '99px'
          }}
        >
          <div className="mode-toggle" style={{ margin: 0 }}>
            <button className={`mode-toggle-btn ${!isPlannerMode ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); setIsPlannerMode(false); }}>
              Malla Oficial
            </button>
            <button className={`mode-toggle-btn ${isPlannerMode ? 'active' : ''}`} onClick={(e) => { 
              e.stopPropagation(); 
              setIsPlannerMode(true); 
              setTutorialStep(-1);
              localStorage.setItem("malla-tutorial-seen", "1");
            }}>
              Mi Planificador
            </button>
          </div>
          <div className="tutorial-arrow-indicator" style={{ top: '120%', left: '20%' }}>
            <span className="tutorial-arrow-text">¡Pruébalo ahora! Haz click aquí</span>
          </div>
        </div>
      )}

      {tutorialStep === 3 && addSemBtnRect && isPlannerMode && (
        <div
          className="tutorial-ruta-highlight"
          style={{
            top: addSemBtnRect.top,
            left: addSemBtnRect.left,
            width: addSemBtnRect.width,
            height: addSemBtnRect.height,
            borderRadius: 'var(--radius)'
          }}
        >
          <button className="btn" style={{ padding: "6px 12px", backgroundColor: "rgba(34, 197, 94, 0.15)", border: "1px solid #22c55e", color: "#22c55e", fontWeight: "600", margin: 0 }} onClick={(e) => { e.stopPropagation(); handleAddSemester(); }}>
            + Semestre
          </button>
          <div className="tutorial-arrow-indicator">
            <span className="tutorial-arrow-text">Agrega semestres extras aquí</span>
          </div>
        </div>
      )}

      {tutorialStep === 4 && convalidateBtnRect && !isReadOnly && (
        <div
          className="tutorial-ruta-highlight tutorial-convalidate-highlight"
          style={{
            top: convalidateBtnRect.top,
            left: convalidateBtnRect.left,
            width: convalidateBtnRect.width,
            height: convalidateBtnRect.height,
          }}
        >
          <button
            className={`btn btn-convalidate ${convalidateMode ? "btn-convalidate-on" : ""}`}
            onClick={(e) => { e.stopPropagation(); setConvalidateMode((v) => !v); }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: "middle", marginRight: 2 }}>
              {convalidateMode ? "verified" : "assignment_turned_in"}
            </span>
            {convalidateMode ? " Convalidar ON" : " Convalidar"}
          </button>
          <div className="tutorial-arrow-indicator">
            <span className="tutorial-arrow-text tutorial-arrow-text-teal">Activa aquí para convalidar ramos</span>
          </div>
        </div>
      )}

      {shareModalOpen && (
        <div className="tutorial-overlay" onClick={() => setShareModalOpen(false)}>
          <div className="tutorial-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="tutorial-title">Compartir Planificación</h2>
            <p className="tutorial-desc">Escribe un nombre personalizado para tu enlace. Por ejemplo: <b>sofi</b> creará el link <i>{window.location.origin}/?plan=sofi</i></p>
            
            {shareStatus !== "success" ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                <input 
                  type="text" 
                  value={shareId} 
                  onChange={(e) => setShareId(e.target.value)} 
                  placeholder="Ej: sofi-2025"
                  className="share-input"
                  autoFocus
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-primary)', cursor: 'pointer', textAlign: 'left' }}>
                  <input type="checkbox" checked={shareEditable} onChange={(e) => setShareEditable(e.target.checked)} style={{ cursor: 'pointer', accentColor: 'var(--accent)', width: '1.2rem', height: '1.2rem', flexShrink: 0 }} />
                  Permitir que el destinatario interactúe y pruebe cambios en la malla (No afectará tu guardado original)
                </label>
                <button 
                  className="tutorial-btn tut-btn-rounded" 
                  onClick={handleShare}
                  disabled={shareStatus === "loading" || !shareId.trim()}
                  style={{ width: '100%', justifyContent: 'center', margin: 0 }}
                >
                  {shareStatus === "loading" ? "Guardando..." : "Generar Link"}
                </button>
                {shareStatus === "error" && <p style={{ color: '#ef4444', fontSize: '0.9rem', margin: 0 }}>Hubo un error al guardar. Intenta con otro nombre.</p>}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                <div className="share-success-box">
                  ¡Link generado con éxito!
                </div>
                <input 
                  type="text" 
                  readOnly 
                  value={`${window.location.origin}/?plan=${shareId.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-')}`} 
                  className="share-input"
                  onClick={(e) => e.target.select()}
                />
                <button 
                  className="tutorial-btn tut-btn-rounded" 
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/?plan=${shareId.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-')}`);
                    alert("¡Copiado al portapapeles!");
                  }}
                  style={{ width: '100%', justifyContent: 'center', margin: 0 }}
                >
                  Copiar Link
                </button>
              </div>
            )}
            <button className="tutorial-skip" onClick={() => setShareModalOpen(false)} style={{ marginTop: '1rem', width: '100%' }}>Cerrar</button>
          </div>
        </div>
      )}

      {showMobileWarning && (
        <div className="tutorial-overlay" onClick={closeMobileWarning} style={{ zIndex: 9999 }}>
          <div className="tutorial-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="tutorial-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Recomendación
            </h2>
            <p className="tutorial-desc">
              Hemos detectado que nos visitas desde un dispositivo móvil. 
              <br/><br/>
              Aunque puedes ver la malla, te recomendamos visitar la página desde un <b>computador</b> para aprovechar todas las funcionalidades.
            </p>
            <div className="tutorial-nav" style={{ marginTop: '1.5rem', justifyContent: 'center' }}>
              <button className="tutorial-btn tut-btn-rounded" onClick={closeMobileWarning} style={{ width: '100%', justifyContent: 'center', margin: 0 }}>
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {tutorialStep >= 0 && (
        <div className="tutorial-overlay" onClick={closeTutorial}>
          <div className="tutorial-modal" onClick={(e) => e.stopPropagation()}>
            {tutorialStep === 0 && (
              <TutorialIntro onNext={() => setTutorialStep(1)} onSkip={closeTutorial} />
            )}
            {tutorialStep === 1 && <TutorialRuta onNext={() => setTutorialStep(2)} onBack={() => setTutorialStep(0)} />}
            {tutorialStep === 2 && <TutorialDragDrop onNext={() => { setTutorialStep(3); setIsPlannerMode(true); }} onBack={() => setTutorialStep(1)} />}
            {tutorialStep === 3 && <TutorialExtraSemester onNext={() => setTutorialStep(4)} onBack={() => setTutorialStep(2)} />}
            {tutorialStep === 4 && <TutorialConvalidar onClose={closeTutorial} onBack={() => setTutorialStep(3)} />}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [careerKey, setCareerKey] = useState(() => localStorage.getItem("malla-career") || null);
  const [sharedPlanData, setSharedPlanData] = useState(null);
  const [sharedPlanId, setSharedPlanId] = useState(null);
  const [isLoadingShared, setIsLoadingShared] = useState(false);
  const [sharedError, setSharedError] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const planId = params.get("plan");
    if (planId) {
      setIsLoadingShared(true);
      fetch(`/api/load?id=${planId}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.careerKey) {
            setSharedPlanData(data);
            setSharedPlanId(planId);
            setCareerKey(data.careerKey);
          } else {
            setSharedError("Plan no encontrado o el link es inválido.");
          }
        })
        .catch(() => setSharedError("Error al cargar la planificación compartida."))
        .finally(() => setIsLoadingShared(false));
    }
  }, []);

  useEffect(() => {
    const oldData = localStorage.getItem("malla-approved");
    if (oldData && !localStorage.getItem("malla-icom-approved")) {
      localStorage.setItem("malla-icom-approved", oldData);
      localStorage.removeItem("malla-approved");
    }
  }, []);

  const selectCareer = useCallback((key) => {
    localStorage.setItem("malla-career", key);
    setCareerKey(key);
  }, []);

  const goHome = useCallback(() => {
    localStorage.removeItem("malla-career");
    setCareerKey(null);
  }, []);

  if (isLoadingShared) {
    return (
      <div className="app career-page">
        <h1 className="career-main-title">Cargando planificación...</h1>
      </div>
    );
  }

  if (sharedError) {
    return (
      <div className="app career-page">
        <h1 className="career-main-title">Lo sentimos</h1>
        <p className="career-subtitle">{sharedError}</p>
        <button className="btn btn-route" onClick={() => { window.location.href = "/"; }} style={{ marginTop: '2rem' }}>
          Volver al Inicio
        </button>
      </div>
    );
  }

  if (!careerKey || !CAREERS[careerKey]) {
    return <CareerSelector onSelect={selectCareer} />;
  }

  return (
    <MallaApp
      key={careerKey}
      careerKey={careerKey}
      careerConfig={CAREERS[careerKey]}
      onSelectCareer={selectCareer}
      onGoHome={() => {
        if (sharedPlanData) {
          window.location.href = "/";
        } else {
          goHome();
        }
      }}
      readOnlyData={sharedPlanData}
      sharedPlanId={sharedPlanId}
    />
  );
}
