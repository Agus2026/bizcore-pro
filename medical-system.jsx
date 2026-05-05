import { useState, useEffect, useRef } from "react";

const TABS = ["Dashboard", "Pacientes", "Órdenes Médicas", "Finanzas", "Agente IA"];

const mockPatients = [
  { id: 1, name: "María López", age: 45, condition: "Hipertensión", lastVisit: "2026-04-28", status: "activo" },
  { id: 2, name: "Carlos Mendez", age: 62, condition: "Diabetes Tipo 2", lastVisit: "2026-05-01", status: "activo" },
  { id: 3, name: "Ana García", age: 33, condition: "Asma", lastVisit: "2026-04-15", status: "pendiente" },
  { id: 4, name: "Luis Ramirez", age: 58, condition: "Artritis", lastVisit: "2026-05-03", status: "activo" },
];

const mockOrders = [
  { id: "ORD-001", patient: "María López", doctor: "Dr. Herrera", type: "Laboratorio", items: ["Hemograma completo", "Glucosa en ayunas"], date: "2026-05-04", status: "pendiente", total: 2800 },
  { id: "ORD-002", patient: "Carlos Mendez", doctor: "Dr. Herrera", type: "Medicamento", items: ["Metformina 500mg", "Glibenclamida 5mg"], date: "2026-05-03", status: "completada", total: 1200 },
  { id: "ORD-003", patient: "Ana García", doctor: "Dra. Soto", type: "Imagen", items: ["Radiografía de tórax", "Espirometría"], date: "2026-05-02", status: "en proceso", total: 4500 },
];

const mockFinance = {
  monthlyRevenue: 285000,
  pendingPayments: 42000,
  completedOrders: 148,
  avgOrderValue: 1925,
  weeklyData: [32000, 41000, 38000, 52000, 45000, 39000, 48000],
  topServices: [
    { name: "Consultas Generales", revenue: 95000, pct: 33 },
    { name: "Laboratorios", revenue: 78000, pct: 27 },
    { name: "Imágenes", revenue: 62000, pct: 22 },
    { name: "Medicamentos", revenue: 50000, pct: 18 },
  ]
};

export default function MedicalSystem() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [orders, setOrders] = useState(mockOrders);
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [newOrder, setNewOrder] = useState({ patient: "", type: "Laboratorio", items: "", doctor: "Dr. Herrera", total: "" });
  const [chatMessages, setChatMessages] = useState([
    { role: "assistant", text: "¡Hola! Soy tu asistente médico con IA. Puedo ayudarte a redactar órdenes médicas, analizar síntomas, revisar interacciones de medicamentos, o responder preguntas clínicas. ¿En qué te ayudo?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const sendMessage = async () => {
    if (!chatInput.trim() || isLoading) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setIsLoading(true);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `Eres un asistente médico clínico experto integrado en un sistema de gestión médica. 
          Ayudas a médicos y personal de salud con:
          - Redacción de órdenes médicas (laboratorios, imágenes, medicamentos)
          - Análisis de síntomas y sugerencias diagnósticas
          - Revisión de interacciones medicamentosas
          - Protocolos clínicos y guías de práctica médica
          - Preguntas sobre dosis, contraindicaciones
          - Gestión administrativa de pacientes
          Responde siempre en español de forma profesional, clara y concisa. 
          IMPORTANTE: Siempre recuerda que las decisiones finales las toma el médico.`,
          messages: [
            ...chatMessages.filter(m => m.role !== "assistant" || chatMessages.indexOf(m) > 0).map(m => ({
              role: m.role,
              content: m.text
            })),
            { role: "user", content: userMsg }
          ]
        })
      });
      const data = await response.json();
      const reply = data.content?.[0]?.text || "Lo siento, ocurrió un error.";
      setChatMessages(prev => [...prev, { role: "assistant", text: reply }]);
    } catch (e) {
      setChatMessages(prev => [...prev, { role: "assistant", text: "Error de conexión. Intenta nuevamente." }]);
    }
    setIsLoading(false);
  };

  const addOrder = () => {
    if (!newOrder.patient || !newOrder.items) return;
    const order = {
      id: `ORD-00${orders.length + 4}`,
      patient: newOrder.patient,
      doctor: newOrder.doctor,
      type: newOrder.type,
      items: newOrder.items.split(",").map(s => s.trim()),
      date: new Date().toISOString().split("T")[0],
      status: "pendiente",
      total: parseInt(newOrder.total) || 0
    };
    setOrders(prev => [order, ...prev]);
    setShowNewOrder(false);
    setNewOrder({ patient: "", type: "Laboratorio", items: "", doctor: "Dr. Herrera", total: "" });
  };

  const statusColor = (s) => ({
    "pendiente": "#f59e0b", "completada": "#10b981", "en proceso": "#3b82f6", "activo": "#10b981"
  }[s] || "#6b7280");

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", fontFamily: "'Syne', 'DM Sans', sans-serif", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0a0f1e; } ::-webkit-scrollbar-thumb { background: #1e40af; border-radius: 2px; }
        .tab-btn { background: none; border: none; cursor: pointer; padding: 10px 20px; color: #64748b; font-family: inherit; font-size: 14px; font-weight: 600; border-bottom: 2px solid transparent; transition: all .2s; }
        .tab-btn.active { color: #60a5fa; border-bottom-color: #60a5fa; }
        .tab-btn:hover { color: #93c5fd; }
        .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 16px; padding: 24px; }
        .btn-primary { background: linear-gradient(135deg, #1d4ed8, #3b82f6); border: none; color: white; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 13px; transition: all .2s; }
        .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 20px rgba(59,130,246,.4); }
        .input-field { background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 10px 14px; color: #e2e8f0; font-family: inherit; font-size: 14px; width: 100%; outline: none; transition: border .2s; }
        .input-field:focus { border-color: #3b82f6; }
        .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; letter-spacing: .5px; }
        .chat-msg { animation: fadeIn .3s ease; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
        .bar { background: linear-gradient(to top, #1d4ed8, #60a5fa); border-radius: 4px 4px 0 0; transition: height .8s ease; }
        .stat-glow { box-shadow: 0 0 30px rgba(59,130,246,.15); }
      `}</style>

      {/* Header */}
      <div style={{ background: "#050a15", borderBottom: "1px solid #1e293b", padding: "16px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, background: "linear-gradient(135deg, #1d4ed8, #7c3aed)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚕️</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.5px" }}>MediCore Pro</div>
            <div style={{ fontSize: 11, color: "#475569", fontWeight: 500 }}>Sistema de Gestión Médica con IA</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ width: 8, height: 8, background: "#10b981", borderRadius: "50%", boxShadow: "0 0 8px #10b981" }}></div>
          <span style={{ fontSize: 12, color: "#10b981", fontWeight: 600 }}>Sistema Activo</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: "#050a15", borderBottom: "1px solid #1e293b", padding: "0 32px", display: "flex", gap: 4 }}>
        {TABS.map(t => <button key={t} className={`tab-btn ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>{t}</button>)}
      </div>

      <div style={{ padding: "28px 32px", maxWidth: 1200, margin: "0 auto" }}>

        {/* DASHBOARD */}
        {activeTab === "Dashboard" && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 26, fontWeight: 800, color: "#f1f5f9" }}>Panel General</h2>
              <p style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>Lunes, 4 de Mayo 2026 — Consultorio Dr. Herrera</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
              {[
                { label: "Pacientes Activos", value: "247", icon: "👥", change: "+12%", color: "#3b82f6" },
                { label: "Ingresos del Mes", value: "$285,000", icon: "💰", change: "+8.3%", color: "#10b981" },
                { label: "Órdenes Hoy", value: "34", icon: "📋", change: "+5", color: "#f59e0b" },
                { label: "Pagos Pendientes", value: "$42,000", icon: "⏳", change: "-3 esta semana", color: "#ef4444" },
              ].map(s => (
                <div key={s.label} className="card stat-glow" style={{ borderColor: s.color + "30" }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: s.color, marginTop: 6, fontWeight: 600 }}>{s.change}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div className="card">
                <h3 style={{ fontSize: 14, fontWeight: 700, color: "#94a3b8", marginBottom: 20, textTransform: "uppercase", letterSpacing: 1 }}>Ingresos Semanales</h3>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 100 }}>
                  {mockFinance.weeklyData.map((v, i) => {
                    const max = Math.max(...mockFinance.weeklyData);
                    const h = (v / max) * 90;
                    const days = ["L","M","X","J","V","S","D"];
                    return (
                      <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                        <div className="bar" style={{ width: "100%", height: h }}></div>
                        <span style={{ fontSize: 10, color: "#475569" }}>{days[i]}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="card">
                <h3 style={{ fontSize: 14, fontWeight: 700, color: "#94a3b8", marginBottom: 16, textTransform: "uppercase", letterSpacing: 1 }}>Top Servicios</h3>
                {mockFinance.topServices.map(s => (
                  <div key={s.name} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontSize: 12, color: "#cbd5e1" }}>{s.name}</span>
                      <span style={{ fontSize: 12, color: "#60a5fa", fontWeight: 700 }}>${s.revenue.toLocaleString()}</span>
                    </div>
                    <div style={{ height: 5, background: "#1e293b", borderRadius: 3 }}>
                      <div style={{ height: "100%", width: `${s.pct}%`, background: "linear-gradient(90deg, #1d4ed8, #60a5fa)", borderRadius: 3 }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PACIENTES */}
        {activeTab === "Pacientes" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontSize: 26, fontWeight: 800, color: "#f1f5f9" }}>Pacientes</h2>
              <button className="btn-primary">+ Nuevo Paciente</button>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {mockPatients.map(p => (
                <div key={p.id} className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 46, height: 46, borderRadius: "50%", background: `linear-gradient(135deg, #1d4ed8, #7c3aed)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, color: "white" }}>
                      {p.name[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: "#f1f5f9" }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{p.age} años • {p.condition}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className="badge" style={{ background: statusColor(p.status) + "20", color: statusColor(p.status) }}>{p.status}</span>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>Última visita: {p.lastVisit}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ÓRDENES MÉDICAS */}
        {activeTab === "Órdenes Médicas" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontSize: 26, fontWeight: 800, color: "#f1f5f9" }}>Órdenes Médicas</h2>
              <button className="btn-primary" onClick={() => setShowNewOrder(true)}>+ Nueva Orden</button>
            </div>

            {showNewOrder && (
              <div className="card" style={{ marginBottom: 20, borderColor: "#1d4ed8" }}>
                <h3 style={{ fontWeight: 700, marginBottom: 16, color: "#60a5fa" }}>Nueva Orden Médica</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 6 }}>Paciente</label>
                    <select className="input-field" value={newOrder.patient} onChange={e => setNewOrder(p => ({ ...p, patient: e.target.value }))}>
                      <option value="">Seleccionar...</option>
                      {mockPatients.map(p => <option key={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 6 }}>Tipo de Orden</label>
                    <select className="input-field" value={newOrder.type} onChange={e => setNewOrder(p => ({ ...p, type: e.target.value }))}>
                      {["Laboratorio", "Imagen", "Medicamento", "Procedimiento", "Consulta Especialista"].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 6 }}>Estudios/Medicamentos (separados por coma)</label>
                  <input className="input-field" value={newOrder.items} onChange={e => setNewOrder(p => ({ ...p, items: e.target.value }))} placeholder="Ej: Hemograma, Glucosa, Colesterol..." />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 6 }}>Médico</label>
                    <input className="input-field" value={newOrder.doctor} onChange={e => setNewOrder(p => ({ ...p, doctor: e.target.value }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 6 }}>Total ($)</label>
                    <input className="input-field" type="number" value={newOrder.total} onChange={e => setNewOrder(p => ({ ...p, total: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="btn-primary" onClick={addOrder}>Guardar Orden</button>
                  <button onClick={() => setShowNewOrder(false)} style={{ background: "#1e293b", border: "none", color: "#94a3b8", padding: "10px 20px", borderRadius: 10, cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
                </div>
              </div>
            )}

            <div style={{ display: "grid", gap: 12 }}>
              {orders.map(o => (
                <div key={o.id} className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 800, color: "#60a5fa" }}>{o.id}</span>
                        <span className="badge" style={{ background: "#1e293b", color: "#94a3b8" }}>{o.type}</span>
                        <span className="badge" style={{ background: statusColor(o.status) + "20", color: statusColor(o.status) }}>{o.status}</span>
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>{o.patient}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{o.doctor} • {o.date}</div>
                      <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {o.items.map(item => (
                          <span key={item} style={{ background: "#1e293b", color: "#93c5fd", padding: "3px 10px", borderRadius: 20, fontSize: 11 }}>{item}</span>
                        ))}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: "#10b981" }}>${o.total.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FINANZAS */}
        {activeTab === "Finanzas" && (
          <div>
            <h2 style={{ fontSize: 26, fontWeight: 800, color: "#f1f5f9", marginBottom: 24 }}>Finanzas del Consultorio</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Ingresos del Mes", value: `$${mockFinance.monthlyRevenue.toLocaleString()}`, sub: "Mayo 2026", icon: "📈", color: "#10b981" },
                { label: "Pagos Pendientes", value: `$${mockFinance.pendingPayments.toLocaleString()}`, sub: "Por cobrar", icon: "⏳", color: "#f59e0b" },
                { label: "Órdenes Completadas", value: mockFinance.completedOrders, sub: "Este mes", icon: "✅", color: "#3b82f6" },
                { label: "Valor Promedio por Orden", value: `$${mockFinance.avgOrderValue.toLocaleString()}`, sub: "Ticket promedio", icon: "💳", color: "#8b5cf6" },
              ].map(s => (
                <div key={s.label} className="card" style={{ borderColor: s.color + "40" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: 13, color: "#64748b", marginBottom: 8 }}>{s.label}</div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
                      <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{s.sub}</div>
                    </div>
                    <span style={{ fontSize: 32 }}>{s.icon}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="card">
              <h3 style={{ fontSize: 14, fontWeight: 700, color: "#94a3b8", marginBottom: 20, textTransform: "uppercase", letterSpacing: 1 }}>Desglose por Servicio — Mayo 2026</h3>
              {mockFinance.topServices.map(s => (
                <div key={s.name} style={{ marginBottom: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 14, color: "#e2e8f0", fontWeight: 600 }}>{s.name}</span>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontSize: 14, color: "#10b981", fontWeight: 800 }}>${s.revenue.toLocaleString()}</span>
                      <span style={{ fontSize: 11, color: "#475569", marginLeft: 8 }}>{s.pct}%</span>
                    </div>
                  </div>
                  <div style={{ height: 8, background: "#1e293b", borderRadius: 4 }}>
                    <div style={{ height: "100%", width: `${s.pct}%`, background: "linear-gradient(90deg, #1d4ed8, #10b981)", borderRadius: 4 }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AGENTE IA */}
        {activeTab === "Agente IA" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <div style={{ width: 42, height: 42, background: "linear-gradient(135deg, #7c3aed, #1d4ed8)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🤖</div>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 800, color: "#f1f5f9" }}>Agente Médico IA</h2>
                <p style={{ fontSize: 12, color: "#475569" }}>Asistente clínico inteligente • Powered by Claude</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
              {["Redactar orden de laboratorio", "Revisar interacciones medicamentosas", "Protocolo para hipertensión", "Calcular dosis pediátrica"].map(s => (
                <button key={s} onClick={() => setChatInput(s)} style={{ background: "#1e293b", border: "1px solid #334155", color: "#93c5fd", padding: "6px 14px", borderRadius: 20, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>{s}</button>
              ))}
            </div>
            <div className="card" style={{ height: 420, display: "flex", flexDirection: "column" }}>
              <div style={{ flex: 1, overflowY: "auto", paddingRight: 8, display: "flex", flexDirection: "column", gap: 12 }}>
                {chatMessages.map((m, i) => (
                  <div key={i} className="chat-msg" style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                    {m.role === "assistant" && (
                      <div style={{ width: 28, height: 28, background: "linear-gradient(135deg, #7c3aed, #1d4ed8)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, marginRight: 8, flexShrink: 0 }}>🤖</div>
                    )}
                    <div style={{
                      maxWidth: "78%", padding: "12px 16px", borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                      background: m.role === "user" ? "linear-gradient(135deg, #1d4ed8, #3b82f6)" : "#1e293b",
                      color: "#e2e8f0", fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-wrap"
                    }}>{m.text}</div>
                  </div>
                ))}
                {isLoading && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 28, height: 28, background: "linear-gradient(135deg, #7c3aed, #1d4ed8)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🤖</div>
                    <div style={{ background: "#1e293b", padding: "12px 16px", borderRadius: "16px 16px 16px 4px", display: "flex", gap: 4 }}>
                      {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#3b82f6", animation: `bounce .8s ${i*.2}s infinite` }}></div>)}
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div style={{ borderTop: "1px solid #1e293b", paddingTop: 16, marginTop: 12, display: "flex", gap: 10 }}>
                <input
                  className="input-field"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendMessage()}
                  placeholder="Pregunta algo al agente médico..."
                />
                <button className="btn-primary" onClick={sendMessage} disabled={isLoading} style={{ whiteSpace: "nowrap" }}>Enviar →</button>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes bounce { 0%,80%,100% { transform:scale(.8); opacity:.5; } 40% { transform:scale(1.2); opacity:1; } }`}</style>
    </div>
  );
}
