import React, { useState } from "react";
import { Heart, Users, ArrowRight, Crown } from "lucide-react";
import PlayingCard from "./PlayingCard.jsx";
import { createDeck } from "../services/gameEngine.js";

export default function GameBoard({ team, pairNumber, prize, onDraw, onContinue, onFinish, onReset }) {
  const [showIntro, setShowIntro] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [lastCard, setLastCard] = useState(null);

  const choose = (cardId) => {
    if (busy || team.status !== "playing") return;
    setBusy(true);
    setTimeout(() => {
      const result = onDraw(cardId);
      setLastCard(result);
      setShowResult(true);
      setBusy(false);
    }, 650);
  };

  if (showIntro) return (
    <section className="game-intro glass">
      <span className="eyebrow gold">ENFRENTAMIENTO {pairNumber}</span>
      <h1>Es hora de elegir.</h1>
      <p>Las nueve cartas esconden dos premios, un pase a la gran final y seis GAME OVER.</p>
      <div className="preview-grid">
        {createDeck(() => 0.5).map((card, i) => <PlayingCard key={`preview-${i}`} card={card} faceDown={false} small />)}
      </div>
      <p className="small-note">Estas son las nueve cartas disponibles: dos premios, un pase a la final y seis GAME OVER.</p>
      <p className="small-note">Cada integrante elige por turnos. El equipo tiene dos vidas.</p>
      <button className="primary-button" onClick={() => setShowIntro(false)}>Tapar y mezclar las cartas <ArrowRight size={18}/></button>
    </section>
  );

  const cardsLeft = team.deck.length;
  return (
    <section className="game-area">
      <div className="game-topline"><span className="eyebrow gold">RONDA {pairNumber}</span><span className="turn-indicator"><Users size={15}/> Elige: <b>{team.members[team.currentMemberIndex] || team.name}</b></span></div>
      <div className="game-score glass">
        <div><span className="muted-label">EQUIPO</span><h2>{team.name}</h2><span className="member-line">{team.members.join(" · ")}</span></div>
        <div className="score-right"><span className="muted-label">ACUMULADO</span><strong>${team.total.toLocaleString("es-MX")}</strong></div>
        <div className="lives"><span className="muted-label">VIDAS</span><div>{[0,1].map((n) => <Heart key={n} size={23} fill={n < team.lives ? "currentColor" : "none"} className={n < team.lives ? "heart-on" : "heart-off"}/>)}</div></div>
      </div>

      {team.status === "playing" && !showResult && (
        <>
          <div className="card-instruction"><h1>Elige una carta</h1><p>Las cartas están mezcladas. La suerte está en tus manos.</p></div>
          <div className={`card-grid ${busy ? "shuffling" : ""}`}>
            {team.deck.map((card) => <PlayingCard key={card.id} onClick={() => choose(card.id)} disabled={busy} />)}
          </div>
          <div className="turn-footer"><span>Turno de <b>{team.members[team.currentMemberIndex]}</b></span><span>{cardsLeft} cartas restantes</span></div>
        </>
      )}

      {showResult && lastCard && (
        <div className="result-overlay">
          <PlayingCard card={lastCard} faceDown={false}/>
          <h2>{lastCard.type === "gameover" ? (team.lives > 0 ? "¡GAME OVER!" : "¡EQUIPO ELIMINADO!") : lastCard.type === "final" ? "¡A LA GRAN FINAL!" : "¡PREMIO PARA EL EQUIPO!"}</h2>
          <p>{lastCard.type === "gameover" ? (team.lives > 0 ? `Pierden una vida. Les queda${team.lives === 1 ? "" : "n"} ${team.lives}.` : "Se agotaron las dos vidas. El acumulado se pierde.") : lastCard.type === "final" ? "Encontraron el pase directo a la final." : `Se suman $${lastCard.amount} al acumulado del equipo.`}</p>
          <button className="primary-button" onClick={() => { setShowResult(false); if (team.status !== "playing") onContinue(); }}>Continuar <ArrowRight size={18}/></button>
        </div>
      )}

      {team.status === "eliminated" && !showResult && <div className="terminal-message danger-panel"><h2>Equipo eliminado</h2><p>El acumulado quedó en $0.</p><button className="primary-button" onClick={onFinish}>Continuar torneo</button></div>}
      {team.status === "final" && !showResult && <div className="terminal-message win-panel"><Crown size={38}/><h2>¡Clasificados a la final!</h2><p>Acumulado: ${team.total}</p><button className="primary-button" onClick={onFinish}>Ir a la gran final</button></div>}
    </section>
  );
}