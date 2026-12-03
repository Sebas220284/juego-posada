import React from "react";
import { Crown, Skull, Banknote, Sparkles } from "lucide-react";

export default function PlayingCard({ card, onClick, disabled, faceDown = true, small = false }) {
  if (faceDown) {
    return (
      <button className={`playing-card back ${small ? "small" : ""}`} onClick={onClick} disabled={disabled} aria-label="Elegir carta">
        <span className="card-back-brand">CASINO<br/>NAVIDEÑO</span>
      </button>
    );
  }

  const type = card?.type;
  const isPrize = type === "prize100" || type === "prize200";
  return (
    <div className={`playing-card face ${isPrize ? "prize" : type === "final" ? "final" : "danger"} ${small ? "small" : ""}`}>
      {isPrize ? <Banknote size={small ? 22 : 32}/> : type === "final" ? <Crown size={small ? 22 : 32}/> : <Skull size={small ? 22 : 32}/>}
      <strong>{card?.label}</strong>
      <span>{type === "final" ? "PASE DIRECTO" : type === "gameover" ? "PIERDES UNA VIDA" : "PARA EL EQUIPO"}</span>
      {type === "final" && <Sparkles className="card-sparkle" size={18}/>}
    </div>
  );
}