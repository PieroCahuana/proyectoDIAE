import { useState, useMemo, useEffect, type CSSProperties } from "react";

/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS - TEMA OSCURO (DEFAULT)
═══════════════════════════════════════════════════════════════ */
const DARK_THEME = {
  bg0:    "#060d1a",
  bg1:    "#0b1629",
  bg2:    "#0f1e35",
  bg3:    "#142440",
  border: "#1a2e4a",
  text1:  "#e8f4fd",
  text2:  "#7a9bbf",
  text3:  "#3a5570",
  accent: "#3b9eff",
  green:  "#22d17a",
  yellow: "#f5a623",
  red:    "#f05252",
  gray:   "#3a5570",
};

const LIGHT_THEME = {
  bg0:    "#f0f4f8",
  bg1:    "#ffffff",
  bg2:    "#f8fafc",
  bg3:    "#e2e8f0",
  border: "#cbd5e1",
  text1:  "#0f172a",
  text2:  "#334155",
  text3:  "#64748b",
  accent: "#3b82f6",
  green:  "#10b981",
  yellow: "#f59e0b",
  red:    "#ef4444",
  gray:   "#94a3b8",
};

type ThemeColors = typeof DARK_THEME;
type Theme = "dark" | "light";

/* ═══════════════════════════════════════════════════════════════
   TYPES
═══════════════════════════════════════════════════════════════ */
type Page = "dashboard" | "inventario" | "mantenimiento" | "reportes";
type EstadoActivo = "Operativo" | "Mantenimiento" | "Baja";

interface Area {
  id: string; name: string;
  activos: number; operativos: number; mantenimiento: number;
  top: string; left: string; width: string; height: string;
  tieneActivos: boolean;
}
interface Activo {
  id: string; codigo: string; nombre: string; tipo: string;
  area: string; estado: EstadoActivo;
  responsable: string; marca: string; fechaIngreso: string;
  observacion?: string;
}

/* ═══════════════════════════════════════════════════════════════
   ZONAS DEL PLANO
═══════════════════════════════════════════════════════════════ */
const AREAS: Area[] = [
  { id:"almacen",        name:"ALMACÉN",              activos:25, operativos:20, mantenimiento:5,  top:"1.5%",  left:"0.8%",  width:"12.8%", height:"38.5%", tieneActivos:true  },
  { id:"gerencia",       name:"GERENCIA",             activos:12, operativos:11, mantenimiento:1,  top:"1.5%",  left:"13.6%", width:"25%",   height:"38.5%", tieneActivos:true  },
  { id:"contabilidad",   name:"CONTABILIDAD",         activos:18, operativos:16, mantenimiento:2,  top:"1.5%",  left:"38.6%", width:"19.5%", height:"38.5%", tieneActivos:true  },
  { id:"rrhh",           name:"RECURSOS HUMANOS",     activos:10, operativos:9,  mantenimiento:1,  top:"1.5%",  left:"58.1%", width:"17.5%", height:"38.5%", tieneActivos:true  },
  { id:"sala_reuniones", name:"SALA DE REUNIONES",    activos:6,  operativos:6,  mantenimiento:0,  top:"1.5%",  left:"75.6%", width:"23.6%", height:"38.5%", tieneActivos:true  },
  { id:"pasillo",        name:"PASILLO",              activos:0,  operativos:0,  mantenimiento:0,  top:"40%",   left:"0%",    width:"100%",  height:"15%",   tieneActivos:false },
  { id:"ventas",         name:"VENTAS Y MARKETING",   activos:14, operativos:12, mantenimiento:2,  top:"55%",   left:"0.8%",  width:"13.8%", height:"44%",   tieneActivos:true  },
  { id:"ti",             name:"TI / SISTEMAS",        activos:35, operativos:30, mantenimiento:5,  top:"55%",   left:"14.6%", width:"16.5%", height:"44%",   tieneActivos:true  },
  { id:"banos",          name:"BAÑOS",                activos:0,  operativos:0,  mantenimiento:0,  top:"55%",   left:"31.1%", width:"15%",   height:"44%",   tieneActivos:false },
  { id:"recepcion",      name:"RECEPCIÓN",            activos:8,  operativos:8,  mantenimiento:0,  top:"55%",   left:"46.1%", width:"21%",   height:"44%",   tieneActivos:true  },
  { id:"area_comun",     name:"ÁREA COMÚN (DESCANSO)",activos:4,  operativos:4,  mantenimiento:0,  top:"55%",   left:"67.1%", width:"16.7%", height:"44%",   tieneActivos:true  },
  { id:"escaleras",      name:"ESCALERAS",            activos:0,  operativos:0,  mantenimiento:0,  top:"55%",   left:"83.8%", width:"15.4%", height:"44%",   tieneActivos:false },
];

const TOTAL_ACTIVOS = AREAS.reduce((s,a)=>s+a.activos,0);
const TOTAL_OP      = AREAS.reduce((s,a)=>s+a.operativos,0);
const TOTAL_MANT    = AREAS.reduce((s,a)=>s+a.mantenimiento,0);

/* ═══════════════════════════════════════════════════════════════
   INVENTARIO COMPLETO Y CORREGIDO
═══════════════════════════════════════════════════════════════ */
const ACTIVOS: Activo[] = [
  { id:"A01", codigo:"MC-LAP-001", nombre:"Laptop Dell Inspiron 15", tipo:"Laptop", area:"ALMACÉN", estado:"Operativo", responsable:"Carlos Quispe", marca:"Dell", fechaIngreso:"2023-01-15" },
  { id:"A02", codigo:"MC-LAP-002", nombre:"Laptop HP ProBook 440 G8", tipo:"Laptop", area:"ALMACÉN", estado:"Mantenimiento", responsable:"Carlos Quispe", marca:"HP", fechaIngreso:"2022-06-20", observacion:"Batería dañada" },
  { id:"A03", codigo:"MC-PC-001", nombre:"PC Lenovo ThinkCentre M70", tipo:"PC", area:"ALMACÉN", estado:"Operativo", responsable:"Carlos Quispe", marca:"Lenovo", fechaIngreso:"2021-11-10" },
  { id:"A04", codigo:"MC-MON-001", nombre:"Monitor Samsung 24\" FHD", tipo:"Monitor", area:"ALMACÉN", estado:"Operativo", responsable:"Carlos Quispe", marca:"Samsung", fechaIngreso:"2021-11-10" },
  { id:"A05", codigo:"MC-IMP-001", nombre:"Impresora HP LaserJet Pro", tipo:"Impresora", area:"ALMACÉN", estado:"Mantenimiento", responsable:"Carlos Quispe", marca:"HP", fechaIngreso:"2020-03-05", observacion:"Tambor desgastado" },
  { id:"G01", codigo:"MC-LAP-010", nombre:"MacBook Pro 14\" M3", tipo:"Laptop", area:"GERENCIA", estado:"Operativo", responsable:"Ana Torres", marca:"Apple", fechaIngreso:"2023-05-01" },
  { id:"G02", codigo:"MC-MON-010", nombre:"Monitor LG 27\" 4K UHD", tipo:"Monitor", area:"GERENCIA", estado:"Operativo", responsable:"Ana Torres", marca:"LG", fechaIngreso:"2023-05-01" },
  { id:"G03", codigo:"MC-TEL-001", nombre:"Teléfono IP Cisco 7942", tipo:"Teléfono", area:"GERENCIA", estado:"Mantenimiento", responsable:"Ana Torres", marca:"Cisco", fechaIngreso:"2020-01-15", observacion:"Sin línea asignada" },
  { id:"C01", codigo:"MC-PC-010", nombre:"PC HP EliteDesk 800 G6", tipo:"PC", area:"CONTABILIDAD", estado:"Operativo", responsable:"Pedro Mamani", marca:"HP", fechaIngreso:"2022-08-10" },
  { id:"C02", codigo:"MC-IMP-010", nombre:"Impresora Epson L3150", tipo:"Impresora", area:"CONTABILIDAD", estado:"Mantenimiento", responsable:"Pedro Mamani", marca:"Epson", fechaIngreso:"2021-04-15", observacion:"Cabezal obstruido" },
  { id:"C03", codigo:"MC-MON-020", nombre:"Monitor Dell P2422H 24\"", tipo:"Monitor", area:"CONTABILIDAD", estado:"Operativo", responsable:"Pedro Mamani", marca:"Dell", fechaIngreso:"2022-08-10" },
  { id:"C04", codigo:"MC-LAP-020", nombre:"Laptop Lenovo ThinkPad E14", tipo:"Laptop", area:"CONTABILIDAD", estado:"Mantenimiento", responsable:"Pedro Mamani", marca:"Lenovo", fechaIngreso:"2021-09-20", observacion:"Pantalla rota" },
  { id:"R01", codigo:"MC-PC-020", nombre:"PC Dell OptiPlex 3080", tipo:"PC", area:"RECURSOS HUMANOS", estado:"Operativo", responsable:"María Condori", marca:"Dell", fechaIngreso:"2022-11-05" },
  { id:"R02", codigo:"MC-LAP-030", nombre:"Laptop HP Pavilion 15-eg", tipo:"Laptop", area:"RECURSOS HUMANOS", estado:"Mantenimiento", responsable:"María Condori", marca:"HP", fechaIngreso:"2021-07-12", observacion:"Teclado dañado" },
  { id:"SR1", codigo:"MC-PRO-001", nombre:"Proyector Epson EB-S41", tipo:"Proyector", area:"SALA DE REUNIONES", estado:"Operativo", responsable:"Administración", marca:"Epson", fechaIngreso:"2022-02-15" },
  { id:"SR2", codigo:"MC-TAB-001", nombre:"Tablet Samsung Tab A8", tipo:"Tablet", area:"SALA DE REUNIONES", estado:"Operativo", responsable:"Administración", marca:"Samsung", fechaIngreso:"2023-01-10" },
  { id:"V01", codigo:"MC-LAP-040", nombre:"Laptop Asus VivoBook 15", tipo:"Laptop", area:"VENTAS Y MARKETING", estado:"Operativo", responsable:"Luis Apaza", marca:"Asus", fechaIngreso:"2022-09-20" },
  { id:"V02", codigo:"MC-IMP-020", nombre:"Impresora Canon PIXMA G3", tipo:"Impresora", area:"VENTAS Y MARKETING", estado:"Mantenimiento", responsable:"Luis Apaza", marca:"Canon", fechaIngreso:"2021-12-10", observacion:"Sin tinta, cabezal bloqueado" },
  { id:"V03", codigo:"MC-MON-030", nombre:"Monitor Acer 22\" VA220Q", tipo:"Monitor", area:"VENTAS Y MARKETING", estado:"Operativo", responsable:"Luis Apaza", marca:"Acer", fechaIngreso:"2022-09-20" },
  { id:"T01", codigo:"MC-SWT-001", nombre:"Switch Cisco Catalyst 2960", tipo:"Switch", area:"TI / SISTEMAS", estado:"Operativo", responsable:"Roberto Flores", marca:"Cisco", fechaIngreso:"2021-06-01" },
  { id:"T02", codigo:"MC-RTR-001", nombre:"Router Mikrotik CCR1036", tipo:"Router", area:"TI / SISTEMAS", estado:"Operativo", responsable:"Roberto Flores", marca:"Mikrotik", fechaIngreso:"2021-06-01" },
  { id:"T03", codigo:"MC-UPS-001", nombre:"UPS APC Back-UPS 1500VA", tipo:"UPS", area:"TI / SISTEMAS", estado:"Mantenimiento", responsable:"Roberto Flores", marca:"APC", fechaIngreso:"2020-08-15", observacion:"Batería agotada" },
  { id:"T04", codigo:"MC-LAP-050", nombre:"Laptop Dell XPS 15 9530", tipo:"Laptop", area:"TI / SISTEMAS", estado:"Operativo", responsable:"Roberto Flores", marca:"Dell", fechaIngreso:"2023-03-01" },
  { id:"T05", codigo:"MC-SWT-002", nombre:"Switch HP ProCurve 2520", tipo:"Switch", area:"TI / SISTEMAS", estado:"Mantenimiento", responsable:"Roberto Flores", marca:"HP", fechaIngreso:"2019-11-20", observacion:"Puerto 12 inactivo" },
  { id:"T06", codigo:"MC-SWT-003", nombre:"Switch TP-Link TL-SG108E", tipo:"Switch", area:"TI / SISTEMAS", estado:"Operativo", responsable:"Roberto Flores", marca:"TP-Link", fechaIngreso:"2022-04-10" },
  { id:"T07", codigo:"MC-LAP-051", nombre:"Laptop Lenovo IdeaPad 5i", tipo:"Laptop", area:"TI / SISTEMAS", estado:"Operativo", responsable:"Roberto Flores", marca:"Lenovo", fechaIngreso:"2022-11-20" },
  { id:"T08", codigo:"MC-SRV-001", nombre:"Servidor HP ProLiant DL20", tipo:"Servidor", area:"TI / SISTEMAS", estado:"Operativo", responsable:"Roberto Flores", marca:"HP", fechaIngreso:"2021-03-10" },
  { id:"T09", codigo:"MC-UPS-002", nombre:"UPS Eaton 5PX 1500VA", tipo:"UPS", area:"TI / SISTEMAS", estado:"Mantenimiento", responsable:"Roberto Flores", marca:"Eaton", fechaIngreso:"2020-10-05", observacion:"Falla overload" },
  { id:"RE1", codigo:"MC-PC-030", nombre:"PC Lenovo IdeaCentre 3", tipo:"PC", area:"RECEPCIÓN", estado:"Operativo", responsable:"Sandra Ramos", marca:"Lenovo", fechaIngreso:"2022-04-10" },
  { id:"RE2", codigo:"MC-IMP-030", nombre:"Impresora Epson TM-T20III", tipo:"Impresora", area:"RECEPCIÓN", estado:"Operativo", responsable:"Sandra Ramos", marca:"Epson", fechaIngreso:"2022-04-10" },
  { id:"AC1", codigo:"MC-TAB-010", nombre:"Tablet Lenovo Tab M10 FHD", tipo:"Tablet", area:"ÁREA COMÚN (DESCANSO)", estado:"Operativo", responsable:"Administración", marca:"Lenovo", fechaIngreso:"2023-06-01" },
  { id:"AC2", codigo:"MC-MON-040", nombre:"Smart TV Samsung 55\" 4K", tipo:"Monitor", area:"ÁREA COMÚN (DESCANSO)", estado:"Operativo", responsable:"Administración", marca:"Samsung", fechaIngreso:"2023-06-01" },
];

/* ═══════════════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════════════ */
function areaColor(a: Area, T: ThemeColors): string {
  if (!a.tieneActivos) return T.gray;
  if (a.mantenimiento >= 5) return T.red;
  if (a.mantenimiento > 0) return T.yellow;
  return T.green;
}

function areaLabel(a: Area): string {
  if (!a.tieneActivos) return "Sin activos TI";
  if (a.mantenimiento >= 5) return "Atención requerida";
  if (a.mantenimiento > 0) return "En mantenimiento";
  return "Todo operativo";
}

/* ═══════════════════════════════════════════════════════════════
   THEME TOGGLE BUTTON
═══════════════════════════════════════════════════════════════ */
function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      aria-label="Cambiar tema"
      style={{
        position: "fixed",
        top: 16,
        right: 16,
        zIndex: 1000,
        width: 44,
        height: 44,
        borderRadius: 44,
        background: "var(--bg2, #0f1e35)",
        border: "1px solid var(--border, #1a2e4a)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 20,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        backdropFilter: "blur(10px)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.1)";
        e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.3)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
      }}
    >
      {theme === "dark" ? "☀️" : "🌙"}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════════ */
const ic = (on: boolean, T: ThemeColors): string => on ? T.accent : T.text3;

interface IconProps {
  on: boolean;
  T: ThemeColors;
}

const IcoHome = ({ on, T }: IconProps) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={ic(on, T)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const IcoList = ({ on, T }: IconProps) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={ic(on, T)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
    <circle cx="3" cy="6" r="1" fill={ic(on, T)}/><circle cx="3" cy="12" r="1" fill={ic(on, T)}/><circle cx="3" cy="18" r="1" fill={ic(on, T)}/>
  </svg>
);

const IcoWrench = ({ on, T }: IconProps) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={ic(on, T)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/>
  </svg>
);

const IcoChart = ({ on, T }: IconProps) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={ic(on, T)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
  </svg>
);

/* ═══════════════════════════════════════════════════════════════
   SIDEBAR
═══════════════════════════════════════════════════════════════ */
const NAV: { id: Page; label: string; Ico: React.ComponentType<IconProps> }[] = [
  { id: "dashboard", label: "Vista General", Ico: IcoHome },
  { id: "inventario", label: "Inventario", Ico: IcoList },
  { id: "mantenimiento", label: "Mantenimiento", Ico: IcoWrench },
  { id: "reportes", label: "Reportes", Ico: IcoChart },
];

function Sidebar({ page, onChange, T }: { page: Page; onChange: (p: Page) => void; T: ThemeColors }) {
  return (
    <aside style={{
      width: 240,
      flexShrink: 0,
      height: "100%",
      background: T.bg1,
      borderRight: `1px solid ${T.border}`,
      display: "flex",
      flexDirection: "column",
      transition: "all 0.3s ease",
    }}>
      {/* Logo y empresa */}
      <div style={{ padding: "20px 16px", borderBottom: `1px solid ${T.border}`, textAlign: "center" }}>
        <div style={{
          width: 56,
          height: 56,
          margin: "0 auto 12px",
          background: `linear-gradient(135deg, ${T.accent}20, ${T.accent}08)`,
          borderRadius: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: `1px solid ${T.accent}30`,
        }}>
          <img src="/logo.png" alt="MC" style={{ width: 40, height: 40, objectFit: "contain" }} onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
            (e.target as HTMLImageElement).parentElement!.innerHTML = "🏭";
          }}/>
        </div>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: T.text1 }}>MC Contratistas</p>
        <p style={{ margin: "4px 0 0", fontSize: 10, color: T.text3, letterSpacing: "1px" }}>MINEROS S.A.C.</p>
      </div>

      {/* Navegación */}
      <div style={{ padding: "16px 12px", flex: 1 }}>
        <p style={{ margin: "0 8px 12px", fontSize: 10, color: T.text3, letterSpacing: "1.5px", fontWeight: 600, textTransform: "uppercase" }}>Módulos</p>
        {NAV.map(({ id, label, Ico }) => {
          const active = page === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                padding: "10px 12px",
                marginBottom: 4,
                borderRadius: 10,
                cursor: "pointer",
                textAlign: "left",
                background: active ? `${T.accent}15` : "transparent",
                border: active ? `1px solid ${T.accent}30` : "1px solid transparent",
                color: active ? T.accent : T.text2,
                fontSize: 13,
                fontWeight: active ? 600 : 400,
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.background = `${T.text3}10`;
                  e.currentTarget.style.transform = "translateX(4px)";
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.transform = "translateX(0)";
                }
              }}
            >
              <Ico on={active} T={T} />
              <span style={{ flex: 1 }}>{label}</span>
              {id === "mantenimiento" && TOTAL_MANT > 0 && (
                <span style={{
                  background: T.yellow,
                  color: T.bg0,
                  fontSize: 10,
                  fontWeight: 800,
                  borderRadius: 20,
                  padding: "2px 8px",
                  minWidth: 24,
                  textAlign: "center",
                }}>
                  {TOTAL_MANT}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ padding: "16px", borderTop: `1px solid ${T.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <span style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: T.green,
            boxShadow: `0 0 8px ${T.green}`,
            display: "inline-block",
            animation: "pulse 2s infinite",
          }}/>
          <span style={{ fontSize: 11, color: T.green, fontWeight: 500 }}>Sistema activo</span>
        </div>
        <p style={{ margin: 0, fontSize: 10, color: T.text3 }}>SIGA-TI v2.0 · 2025</p>
      </div>
    </aside>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TOPBAR
═══════════════════════════════════════════════════════════════ */
interface Kpi {
  label: string;
  value: number;
  color: string;
}

function Topbar({ title, sub, kpis, T }: { title: string; sub: string; kpis?: Kpi[]; T: ThemeColors }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "12px 24px",
      background: T.bg1,
      borderBottom: `1px solid ${T.border}`,
      flexShrink: 0,
      gap: 16,
      flexWrap: "wrap",
    }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: T.text1, letterSpacing: "-0.3px" }}>{title}</h1>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: T.text3 }}>{sub}</p>
      </div>
      {kpis && (
        <div style={{ display: "flex", gap: 12 }}>
          {kpis.map((k) => (
            <div
              key={k.label}
              style={{
                background: `${k.color}10`,
                border: `1px solid ${k.color}30`,
                borderRadius: 12,
                padding: "8px 18px",
                textAlign: "center",
                minWidth: 90,
                transition: "all 0.3s ease",
                cursor: "default",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = `0 6px 16px ${k.color}20`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 800, color: k.color, lineHeight: 1.2 }}>{k.value}</div>
              <div style={{ fontSize: 9, color: T.text3, marginTop: 4, textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 500 }}>{k.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE 1 — DASHBOARD
═══════════════════════════════════════════════════════════════ */
function DashboardPage({ T }: { T: ThemeColors }) {
  const [hovered, setHovered] = useState<Area | null>(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <Topbar
        T={T}
        title="Vista General"
        sub="Mapa interactivo de activos TI · MC Contratistas Mineros S.A.C."
        kpis={[
          { label: "Total activos", value: TOTAL_ACTIVOS, color: T.accent },
          { label: "Operativos", value: TOTAL_OP, color: T.green },
          { label: "Mantenimiento", value: TOTAL_MANT, color: T.yellow },
        ]}
      />

      <div style={{ display: "flex", flex: 1, minHeight: 0, gap: 12, padding: 16 }}>
        {/* Panel lateral de detalle */}
        <div style={{ width: 260, flexShrink: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{
            flex: 1,
            background: T.bg2,
            border: `1px solid ${T.border}`,
            borderRadius: 16,
            padding: "18px",
            display: "flex",
            flexDirection: "column",
            overflow: "auto",
          }}>
            <SectionLabel T={T}>Detalle del Área</SectionLabel>
            {hovered ? (
              <div style={{ marginTop: 12, animation: "fadeInUp 0.3s ease" }}>
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 12px",
                  borderRadius: 20,
                  fontSize: 11,
                  fontWeight: 600,
                  marginBottom: 12,
                  background: `${areaColor(hovered, T)}20`,
                  color: areaColor(hovered, T),
                  border: `1px solid ${areaColor(hovered, T)}40`,
                }}>
                  <span>●</span> {areaLabel(hovered)}
                </span>

                <h2 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700, color: T.text1 }}>{hovered.name}</h2>

                {hovered.tieneActivos ? (
                  <>
                    <SRow icon="📦" label="Total activos" value={hovered.activos} T={T} />
                    <SRow icon="✅" label="Operativos" value={hovered.operativos} vc={T.green} T={T} />
                    <SRow icon="⚠️" label="Mantenimiento" value={hovered.mantenimiento} vc={T.yellow} T={T} />
                    <div style={{ marginTop: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <span style={{ fontSize: 11, color: T.text3 }}>Estado operativo</span>
                        <span style={{ fontSize: 12, color: T.text1, fontWeight: 700 }}>
                          {Math.round((hovered.operativos / hovered.activos) * 100)}%
                        </span>
                      </div>
                      <div style={{ background: T.bg3, borderRadius: 99, height: 6, overflow: "hidden" }}>
                        <div style={{
                          height: 6,
                          borderRadius: 99,
                          width: `${(hovered.operativos / hovered.activos) * 100}%`,
                          background: areaColor(hovered, T),
                          transition: "width 0.5s ease",
                          boxShadow: `0 0 8px ${areaColor(hovered, T)}`,
                        }}/>
                      </div>
                    </div>
                  </>
                ) : (
                  <p style={{ color: T.text3, fontSize: 12, marginTop: 16 }}>Esta zona no tiene activos TI registrados.</p>
                )}
              </div>
            ) : (
              <div style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                opacity: 0.4,
              }}>
                <span style={{ fontSize: 40 }}>🗺️</span>
                <p style={{ color: T.text3, fontSize: 12, textAlign: "center", margin: 0, lineHeight: 1.5 }}>
                  Pasa el cursor sobre<br />una zona del plano
                </p>
              </div>
            )}
          </div>

          {/* Leyenda */}
          <div style={{ background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 16, padding: "16px" }}>
            <SectionLabel T={T}>Leyenda</SectionLabel>
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                [T.green, "Todo operativo", "✅"],
                [T.yellow, "Tiene mantenimiento", "⚠️"],
                [T.red, "Atención requerida", "🔴"],
                [T.gray, "Sin activos TI", "⚪"]
              ].map(([c, l, e]) => (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 14 }}>{e}</span>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: c as string, display: "inline-block", flexShrink: 0, boxShadow: `0 0 6px ${c}` }}/>
                  <span style={{ fontSize: 11.5, color: T.text2 }}>{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mapa */}
        <div style={{
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          background: T.bg2,
          border: `1px solid ${T.border}`,
          borderRadius: 16,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}>
          <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <img
              src="/plano.png"
              alt="Plano de oficinas"
              style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", userSelect: "none" }}
              draggable={false}
              onError={(e) => {
                (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%231a2e4a'/%3E%3Ctext x='400' y='300' text-anchor='middle' fill='%237a9bbf' font-size='16'%3EPlano no disponible%3C/text%3E%3C/svg%3E";
              }}
            />
            {AREAS.map((area) => {
              const active = hovered?.id === area.id;
              const col = areaColor(area, T);
              return (
                <div
                  key={area.id}
                  onMouseEnter={() => setHovered(area)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    position: "absolute",
                    top: area.top,
                    left: area.left,
                    width: area.width,
                    height: area.height,
                    cursor: area.tieneActivos ? "pointer" : "default",
                    border: active ? `2px solid ${col}` : "2px solid transparent",
                    background: active ? `${col}15` : "transparent",
                    borderRadius: 4,
                    transition: "all 0.2s ease",
                    boxSizing: "border-box",
                  }}
                >
                  {area.tieneActivos && (
                    <span style={{
                      position: "absolute",
                      top: 4,
                      right: 4,
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: col,
                      display: "block",
                      boxShadow: active ? `0 0 12px ${col}` : `0 0 6px ${col}`,
                      animation: active ? "pulse 1.5s infinite" : "none",
                    }}/>
                  )}
                  {active && area.tieneActivos && (
                    <span style={{
                      position: "absolute",
                      bottom: 6,
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: T.bg0,
                      color: T.text1,
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "4px 12px",
                      borderRadius: 20,
                      whiteSpace: "nowrap",
                      border: `1px solid ${col}66`,
                      boxShadow: `0 4px 12px rgba(0,0,0,0.3)`,
                      pointerEvents: "none",
                    }}>
                      {area.activos} activos
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE 2 — INVENTARIO
═══════════════════════════════════════════════════════════════ */
function InventarioPage({ T }: { T: ThemeColors }) {
  const [search, setSearch] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroArea, setFiltroArea] = useState("Todas");

  const areasUnicas = ["Todas", ...Array.from(new Set(ACTIVOS.map(a => a.area)))];
  const filtered = useMemo(() => ACTIVOS.filter(a => {
    const q = search.toLowerCase();
    return (a.nombre.toLowerCase().includes(q) || a.codigo.toLowerCase().includes(q) || a.marca.toLowerCase().includes(q))
      && (filtroEstado === "Todos" || a.estado === filtroEstado)
      && (filtroArea === "Todas" || a.area === filtroArea);
  }), [search, filtroEstado, filtroArea]);

  const ESTADO_STYLE: Record<EstadoActivo, CSSProperties> = {
    Operativo: { background: `${T.green}15`, color: T.green, border: `1px solid ${T.green}40` },
    Mantenimiento: { background: `${T.yellow}15`, color: T.yellow, border: `1px solid ${T.yellow}40` },
    Baja: { background: `${T.text3}15`, color: T.text3, border: `1px solid ${T.border}` },
  };

  const inputStyle: CSSProperties = {
    background: T.bg3,
    border: `1px solid ${T.border}`,
    borderRadius: 10,
    padding: "8px 14px",
    color: T.text1,
    fontSize: 12,
    outline: "none",
    fontFamily: "inherit",
    transition: "all 0.2s ease",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <Topbar T={T} title="Inventario de Activos TI" sub={`${filtered.length} de ${ACTIVOS.length} activos registrados`} />

      <div style={{ display: "flex", gap: 10, padding: "12px 20px", background: T.bg1, borderBottom: `1px solid ${T.border}`, flexShrink: 0, flexWrap: "wrap" }}>
        <input
          placeholder="🔍 Buscar nombre, código o marca..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ ...inputStyle, flex: 1, minWidth: 200 }}
        />
        <select value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)} style={inputStyle}>
          {["Todos", "Operativo", "Mantenimiento", "Baja"].map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={filtroArea} onChange={e => setFiltroArea(e.target.value)} style={inputStyle}>
          {areasUnicas.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: "0 20px 20px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 16 }}>
          <thead>
            <tr style={{ position: "sticky", top: 0, background: T.bg1, zIndex: 1 }}>
              {["Código", "Nombre / Observación", "Tipo", "Área", "Estado", "Responsable", "Marca", "Ingreso"].map(h => (
                <th key={h} style={{ padding: "12px 14px", textAlign: "left", fontSize: 10, fontWeight: 700, color: T.text3, letterSpacing: "1px", textTransform: "uppercase", borderBottom: `1px solid ${T.border}`, whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 60, textAlign: "center", color: T.text3, fontSize: 14 }}>
                  <span style={{ fontSize: 48, display: "block", marginBottom: 12 }}>🔍</span>
                  Sin resultados para los filtros seleccionados
                </td>
              </tr>
            ) : (
              filtered.map((a, i) => (
                <tr
                  key={a.id}
                  style={{
                    background: i % 2 ? `${T.bg2}80` : "transparent",
                    borderBottom: `1px solid ${T.border}20`,
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = `${T.bg3}80`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = i % 2 ? `${T.bg2}80` : "transparent"; }}
                >
                  <td style={{ ...cellStyle, color: T.accent }}><code style={{ fontSize: 11, color: "inherit", fontFamily: "monospace" }}>{a.codigo}</code></td>
                  <td style={cellStyle}>
                    <div style={{ color: T.text1, fontSize: 12.5, fontWeight: 500 }}>{a.nombre}</div>
                    {a.observacion && <div style={{ color: T.text3, fontSize: 10.5, marginTop: 4 }}>⚠ {a.observacion}</div>}
                  </td>
                  <td style={cellStyle}><span style={{ fontSize: 11.5, color: T.text2 }}>{a.tipo}</span></td>
                  <td style={cellStyle}><span style={{ fontSize: 10.5, color: T.text3, background: T.bg3, padding: "3px 10px", borderRadius: 6, border: `1px solid ${T.border}`, whiteSpace: "nowrap" }}>{a.area}</span></td>
                  <td style={cellStyle}><span style={{ ...ESTADO_STYLE[a.estado], display: "inline-block", padding: "3px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{a.estado}</span></td>
                  <td style={cellStyle}><span style={{ fontSize: 11.5, color: T.text2 }}>{a.responsable}</span></td>
                  <td style={cellStyle}><span style={{ fontSize: 11.5, color: T.text3 }}>{a.marca}</span></td>
                  <td style={cellStyle}><span style={{ fontSize: 11, color: T.text3, fontFamily: "monospace" }}>{a.fechaIngreso}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const cellStyle: CSSProperties = { padding: "12px 14px", verticalAlign: "top" };

/* ═══════════════════════════════════════════════════════════════
   PAGE 3 — MANTENIMIENTO
═══════════════════════════════════════════════════════════════ */
function MantenimientoPage({ T }: { T: ThemeColors }) {
  const items = ACTIVOS.filter(a => a.estado === "Mantenimiento");
  const byArea = AREAS.filter(a => a.mantenimiento > 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <Topbar T={T} title="Gestión de Mantenimiento" sub={`${items.length} activos actualmente fuera de servicio`} />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: "12px 20px", background: T.bg1, borderBottom: `1px solid ${T.border}`, flexShrink: 0 }}>
        {byArea.map(a => (
          <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 8, background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 10, padding: "6px 14px" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: areaColor(a, T), display: "inline-block", boxShadow: `0 0 6px ${areaColor(a, T)}` }}/>
            <span style={{ fontSize: 11.5, color: T.text2 }}>{a.name}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: T.yellow }}>{a.mantenimiento}</span>
          </div>
        ))}
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 14 }}>
          {items.map((a) => (
            <div
              key={a.id}
              style={{
                background: T.bg2,
                border: `1px solid ${T.border}`,
                borderRadius: 14,
                padding: "16px",
                borderLeft: `4px solid ${T.yellow}`,
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.15)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <code style={{ fontSize: 11, color: T.accent, fontWeight: 600 }}>{a.codigo}</code>
                <span style={{
                  background: `${T.yellow}15`,
                  color: T.yellow,
                  border: `1px solid ${T.yellow}40`,
                  display: "inline-block",
                  padding: "3px 12px",
                  borderRadius: 20,
                  fontSize: 10.5,
                  fontWeight: 600,
                }}>
                  {a.tipo}
                </span>
              </div>
              <h3 style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 600, color: T.text1 }}>{a.nombre}</h3>
              <p style={{ margin: "0 0 10px", fontSize: 11.5, color: T.text3 }}>{a.area}</p>
              {a.observacion && (
                <div style={{ background: T.bg3, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", marginBottom: 10 }}>
                  <span style={{ fontSize: 11.5, color: T.text2 }}>⚠ {a.observacion}</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, paddingTop: 8, borderTop: `1px solid ${T.border}40` }}>
                <span style={{ fontSize: 10.5, color: T.text3 }}>{a.responsable}</span>
                <span style={{ fontSize: 10.5, color: T.text3 }}>{a.marca} · {a.fechaIngreso}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE 4 — REPORTES
═══════════════════════════════════════════════════════════════ */
function ReportesPage({ T }: { T: ThemeColors }) {
  const areasConActivos = AREAS.filter(a => a.tieneActivos);
  const maxVal = Math.max(...areasConActivos.map(a => a.activos));

  const tipoMap = (() => {
    const m: Record<string, number> = {};
    ACTIVOS.forEach(a => { m[a.tipo] = (m[a.tipo] || 0) + 1; });
    return Object.entries(m).sort((x, y) => y[1] - x[1]);
  })();

  const R = 48, C2 = 2 * Math.PI * R;
  const opPct = TOTAL_OP / TOTAL_ACTIVOS;
  const mantPct = TOTAL_MANT / TOTAL_ACTIVOS;

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <Topbar T={T} title="Reportes y Analítica" sub="Estado consolidado del parque tecnológico" />
      <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>

          {/* Activos por área */}
          <div style={{ gridColumn: "1 / -1", background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20 }}>
            <SectionLabel T={T}>Activos por Área</SectionLabel>
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              {areasConActivos.map(a => (
                <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 11, color: T.text3, width: 180, flexShrink: 0, textAlign: "right", fontWeight: 500 }}>{a.name}</span>
                  <div style={{ flex: 1, background: T.bg3, borderRadius: 6, height: 20, overflow: "hidden", position: "relative" }}>
                    <div style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      height: "100%",
                      width: `${(a.operativos / maxVal) * 100}%`,
                      background: T.green,
                      borderRadius: 6,
                      transition: "width 0.5s ease",
                    }} />
                    <div style={{
                      position: "absolute",
                      left: `${(a.operativos / maxVal) * 100}%`,
                      top: 0,
                      height: "100%",
                      width: `${(a.mantenimiento / maxVal) * 100}%`,
                      background: T.yellow,
                      borderRadius: 6,
                      transition: "width 0.5s ease",
                    }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: T.text1, width: 30, textAlign: "right" }}>{a.activos}</span>
                </div>
              ))}
              <div style={{ display: "flex", gap: 20, marginTop: 12, paddingLeft: 192 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 12, height: 12, background: T.green, borderRadius: 3, display: "inline-block" }} />
                  <span style={{ fontSize: 11, color: T.text3 }}>Operativo</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 12, height: 12, background: T.yellow, borderRadius: 3, display: "inline-block" }} />
                  <span style={{ fontSize: 11, color: T.text3 }}>Mantenimiento</span>
                </div>
              </div>
            </div>
          </div>

          {/* Estado General - Donut Chart */}
          <div style={{ background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20 }}>
            <SectionLabel T={T}>Estado General</SectionLabel>
            <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 20 }}>
              <svg width="130" height="130" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r={R} fill="none" stroke={T.bg3} strokeWidth="12" />
                <circle
                  cx="60" cy="60" r={R} fill="none" stroke={T.green} strokeWidth="12"
                  strokeDasharray={`${opPct * C2} ${C2}`} strokeDashoffset={0} transform="rotate(-90 60 60)"
                  style={{ filter: `drop-shadow(0 0 6px ${T.green})`, transition: "stroke-dasharray 0.8s ease" }}
                />
                <circle
                  cx="60" cy="60" r={R} fill="none" stroke={T.yellow} strokeWidth="12"
                  strokeDasharray={`${mantPct * C2} ${C2}`} strokeDashoffset={-(opPct * C2)} transform="rotate(-90 60 60)"
                  style={{ filter: `drop-shadow(0 0 6px ${T.yellow})`, transition: "stroke-dasharray 0.8s ease" }}
                />
                <text x="60" y="56" textAnchor="middle" fill={T.text1} fontSize="18" fontWeight="800">{Math.round(opPct * 100)}%</text>
                <text x="60" y="72" textAnchor="middle" fill={T.text3} fontSize="9">operativo</text>
              </svg>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
                {[
                  { label: "Operativos", value: TOTAL_OP, color: T.green },
                  { label: "Mantenimiento", value: TOTAL_MANT, color: T.yellow }
                ].map(x => (
                  <div key={x.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 10, height: 10, borderRadius: "50%", background: x.color, display: "inline-block", boxShadow: `0 0 8px ${x.color}` }} />
                    <span style={{ fontSize: 12.5, color: T.text2, flex: 1 }}>{x.label}</span>
                    <span style={{ fontSize: 20, fontWeight: 800, color: x.color }}>{x.value}</span>
                  </div>
                ))}
                <div style={{ marginTop: 8, background: T.bg3, borderRadius: 10, padding: "10px 14px", textAlign: "center" }}>
                  <span style={{ fontSize: 11, color: T.text3 }}>Total registrados</span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: T.accent, marginLeft: 12 }}>{TOTAL_ACTIVOS}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Por tipo de equipo */}
          <div style={{ background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20 }}>
            <SectionLabel T={T}>Por Tipo de Equipo</SectionLabel>
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              {tipoMap.map(([tipo, count]) => {
                const maxCount = tipoMap[0][1];
                return (
                  <div key={tipo} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 12, color: T.text2, width: 90, flexShrink: 0, fontWeight: 500 }}>{tipo}</span>
                    <div style={{ flex: 1, background: T.bg3, borderRadius: 8, height: 14, overflow: "hidden" }}>
                      <div style={{
                        height: "100%",
                        borderRadius: 8,
                        background: `linear-gradient(90deg, ${T.accent}, ${T.accent}cc)`,
                        width: `${(count / maxCount) * 100}%`,
                        boxShadow: `0 0 8px ${T.accent}80`,
                        transition: "width 0.5s ease",
                      }} />
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 700, color: T.text2, width: 30, textAlign: "right" }}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MICRO-COMPONENTS
═══════════════════════════════════════════════════════════════ */
function SectionLabel({ children, T }: { children: React.ReactNode; T: ThemeColors }) {
  return (
    <p style={{
      margin: 0,
      fontSize: 10,
      fontWeight: 700,
      color: T.text3,
      letterSpacing: "2px",
      textTransform: "uppercase",
    }}>
      {children}
    </p>
  );
}

interface SRowProps {
  icon: string;
  label: string;
  value: number;
  vc?: string;
  T: ThemeColors;
}

function SRow({ icon, label, value, vc, T }: SRowProps) {
  const color = vc || T.text1;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid ${T.border}30` }}>
      <span style={{ fontSize: 13 }}>{icon}</span>
      <span style={{ flex: 1, fontSize: 12, color: T.text2 }}>{label}</span>
      <span style={{ fontSize: 15, fontWeight: 700, color }}>{value}</span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("theme") as Theme;
    return saved || "dark";
  });
  const T = theme === "dark" ? DARK_THEME : LIGHT_THEME;

  useEffect(() => {
    localStorage.setItem("theme", theme);
    document.documentElement.style.setProperty("--bg2", T.bg2);
    document.documentElement.style.setProperty("--border", T.border);
    document.documentElement.style.setProperty("--accent", T.accent);
  }, [theme, T]);

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark");
  };

  // Agregar animación global al documento
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div style={{
      display: "flex",
      width: "100%",
      height: "100%",
      background: T.bg0,
      color: T.text1,
      overflow: "hidden",
      transition: "background 0.3s ease, color 0.3s ease",
    }}>
      <ThemeToggle theme={theme} onToggle={toggleTheme} />
      <Sidebar page={page} onChange={setPage} T={T} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, minHeight: 0, overflow: "hidden" }}>
        {page === "dashboard" && <DashboardPage T={T} />}
        {page === "inventario" && <InventarioPage T={T} />}
        {page === "mantenimiento" && <MantenimientoPage T={T} />}
        {page === "reportes" && <ReportesPage T={T} />}
      </div>
    </div>
  );
}