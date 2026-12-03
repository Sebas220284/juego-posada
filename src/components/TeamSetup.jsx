import React, { useState } from "react";
import { Plus, Users, Trash2 } from "lucide-react";

const blank = () => ({ id: crypto.randomUUID(), name: "", members: ["", "", "", ""] });

export default function TeamSetup({ onStart, onBack, initialPrize = 1000 }) {
  const [teams, setTeams] = useState([blank(), blank()]);
  const [prize, setPrize] = useState(initialPrize);
  const updateTeam = (id, field, value) => setTeams((old) => old.map((t) => t.id === id ? { ...t, [field]: value } : t));
  const updateMember = (id, index, value) => setTeams((old) => old.map((t) => t.id === id ? { ...t, members: t.members.map((m, i) => i === index ? value : m) } : t));
  const addTeam = () => setTeams((old) => [...old, blank()]);
  const removeTeam = (id) => setTeams((old) => old.length > 2 ? old.filter((t) => t.id !== id) : old);

  const valid = teams.length >= 2 && teams.every((t) => t.name.trim() && t.members.every((m) => m.trim())) && Number(prize) > 0;
  return (
    <main className="setup-page">
      <header className="topbar"><button className="text-button" onClick={onBack}>← Volver</button><span className="eyebrow">CONFIGURACIÓN DEL TORNEO</span></header>
      <section className="page-heading"><span className="eyebrow gold">QUE COMIENCE EL JUEGO</span><h1>Registra a los equipos</h1><p>Cada equipo debe tener un nombre y cuatro integrantes. El orden de los integrantes determina quién elige cada carta.</p></section>
      <label className="prize-setting">Premio mayor de la final <span><b>$</b><input type="number" min="1" value={prize} onChange={(e) => setPrize(e.target.value)}/></span></label>
      <div className="team-form-grid">
        {teams.map((team, index) => (
          <section className="team-form glass" key={team.id}>
            <div className="team-form-title"><span className="team-number">0{index + 1}</span><h2>Equipo {index + 1}</h2>{teams.length > 2 && <button className="icon-button" onClick={() => removeTeam(team.id)} aria-label="Eliminar equipo"><Trash2 size={17}/></button>}</div>
            <label>Nombre del equipo<input value={team.name} onChange={(e) => updateTeam(team.id, "name", e.target.value)} placeholder="Ej. Los Renos"/></label>
            <div className="member-label"><Users size={15}/> Integrantes</div>
            {team.members.map((member, i) => <label className="member-input" key={i}><span>{i + 1}</span><input value={member} onChange={(e) => updateMember(team.id, i, e.target.value)} placeholder={`Nombre del integrante ${i + 1}`}/></label>)}
          </section>
        ))}
      </div>
      <button className="secondary-button add-team" onClick={addTeam}><Plus size={18}/> Agregar otro equipo</button>
      <div className="setup-footer"><span>{teams.length} equipos · 4 integrantes por equipo</span><button className="primary-button" disabled={!valid} onClick={() => onStart(teams, Number(prize))}>Crear torneo <span>→</span></button></div>
    </main>
  );
}