import React, { useMemo, useState } from "react";
import { Crown, Sparkles, Trophy } from "lucide-react";

function makeTwoCards() {
  const values = Array.from({ length: 13 }, (_, i) => i + 2);
  const a = values[Math.floor(Math.random() * values.length)];
  const remaining = values.filter((v) => v !== a);
  const b = remaining[Math.floor(Math.random() * remaining.length)];
  return [a, b].sort(() => Math.random() - 0.5);
}
const label = (v) => ({ 11: "J", 12: "Q", 13: "K", 14: "A" }[v] || String(v));

export default function FinalGame({ team, prize, onComplete }) {
  const cards = useMemo(makeTwoCards, []);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);
  const won = selected !== null && cards[selected] === Math.max(...cards);

  const reveal = (index) => {
    if (revealed) return;
    setSelected(index);
    setRevealed(true);
    setTimeout(() => setDone(true), 700);
  };

  return (
    <section className="final-screen glass">
      <span className="eyebrow gold">LA ÚLTIMA JUGADA</span>
      <Crown className="final-crown" size={48}/>
      <h1>Gran final</h1>
      <p>{team.name}, llegaron hasta aquí. Elijan una carta: gana la de mayor valor.</p>
      <div className="final-prize"><span>PREMIO MAYOR</span><strong>${Number(prize).toLocaleString("es-MX")}</strong></div>
      <div className="final-cards">
        {cards.map((value, i) => <button key={i} className={`final-card ${revealed ? "revealed" : ""} ${selected === i ? "selected" : ""}`} onClick={() => reveal(i)} disabled={revealed}>
          {revealed ? <><span>{label(value)}</span><small>{value === 14 ? "AS" : value === 13 ? "REY" : value === 12 ? "REINA" : value === 11 ? "JOTA" : "CARTA"}</small></> : <span className="question">?</span>}
        </button>)}
      </div>
      {done && <div className={won ? "final-outcome win-panel" : "final-outcome danger-panel"}>
        {won ? <Trophy size={36}/> : <Sparkles size={36}/>}
        <h2>{won ? "¡SON LOS CAMPEONES!" : "¡Esta vez no se pudo!"}</h2>
        <p>{won ? `Ganaron el premio mayor de $${Number(prize).toLocaleString("es-MX")}.` : "No eligieron la carta mayor. El premio mayor queda sin ganador."}</p>
        <button className="primary-button" onClick={() => onComplete(won)}>Ver resultados</button>
      </div>}
    </section>
  );
}