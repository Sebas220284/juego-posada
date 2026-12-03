import React, { useEffect, useMemo, useState } from "react";
import { Sparkles, Settings, Trophy, RotateCcw, Volume2, VolumeX, PartyPopper, Crown, Users } from "lucide-react";
import TeamSetup from "./components/TeamSetup.jsx";
import GameBoard from "./components/GameBoard.jsx";
import FinalGame from "./components/FinalGame.jsx";
import { createTeam, createDeck, drawCard, createTournamentPairs, settleFinal } from "./services/gameEngine.js";
import { loadState, saveState, clearState } from "./services/storage.js";

const initial = loadState();

export default function App() {
  const [view, setView] = useState(initial?.view || "Inicio");
  const [teams, setTeams] = useState(initial?.teams || []);
  const [pairs, setPairs] = useState(initial?.pairs || []);
  const [pairIndex, setPairIndex] = useState(initial?.pairIndex || 0);
  const [activeTeamIndex, setActiveTeamIndex] = useState(initial?.activeTeamIndex || 0);
  const [prize, setPrize] = useState(initial?.prize || 1000);
  const [champion, setChampion] = useState(initial?.champion || null);
  const [sound, setSound] = useState(false);

  useEffect(() => saveState({ view, teams, pairs, pairIndex, activeTeamIndex, prize, champion }), [view, teams, pairs, pairIndex, activeTeamIndex, prize, champion]);

  const currentPair = pairs[pairIndex];
  const activeTeamId = currentPair?.teams?.[activeTeamIndex];
  const activeTeam = teams.find((t) => t.id === activeTeamId);

  const updateTeam = (updated) => setTeams((old) => old.map((t) => t.id === updated.id ? updated : t));

  const startTournament = (formTeams, finalPrize) => {
    const created = formTeams.map((t) => createTeam(t.name, t.members));
    const newPairs = createTournamentPairs(created);
    setTeams(created);
    setPairs(newPairs);
    setPrize(finalPrize);
    setPairIndex(0);
    setActiveTeamIndex(0);
    setChampion(null);
    setView("game");
  };

  const draw = (cardId) => {
    const result = drawCard(activeTeam, cardId);
    updateTeam(result.team);
    return result.result;
  };

  const nextTurn = () => {
    if (activeTeamIndex === 0 && currentPair?.teams.length > 1) {
      setActiveTeamIndex(1);
      return;
    }
    advancePair();
  };

  const advancePair = () => {
    const nextIndex = pairIndex + 1;
    if (nextIndex < pairs.length) {
      setPairIndex(nextIndex);
      setActiveTeamIndex(0);
      return;
    }
    const qualified = teams.filter((t) => ["final", "champion"].includes(t.status));
    if (qualified.length === 0) {
      setView("results");
      return;
    }
    if (qualified.length === 1) {
      setChampion(qualified[0].id);
      setView("final");
      return;
    }
    const resetQualified = qualified.map((t) => ({ ...t, status: "playing", lives: 2, currentMemberIndex: 0, history: [], deck: undefined, revealed: null }));
    const prepared = resetQualified.map((t) => ({ ...t, deck: createDeck() }));
    setTeams((old) => [...old.filter((t) => !qualified.some((q) => q.id === t.id)), ...prepared]);
    setPairs(createTournamentPairs(prepared));
    setPairIndex(0);
    setActiveTeamIndex(0);
  };

  const finishTeam = () => {
    if (activeTeamIndex === 0 && currentPair?.teams.length > 1) {
      setActiveTeamIndex(1);
    } else {
      advancePair();
    }
  };

  const finishFinal = (won) => {
    const winner = teams.find((t) => t.id === champion);
    if (winner) {
      const updated = settleFinal({ ...winner, status: "final" }, won, prize);
      updateTeam(updated);
      if (won) setChampion(updated.id);
    }
    setView("results");
  };

  const reset = () => {
    if (!window.confirm("¿Seguro que quieres borrar el torneo actual y comenzar de nuevo?")) return;
    clearState();
    setTeams([]); setPairs([]); setPairIndex(0); setActiveTeamIndex(0); setChampion(null); setPrize(1000); setView("home");
  };

  const activeFinalTeam = teams.find((t) => t.id === champion) || teams.find((t) => t.status === "final");

  return (
    <div className="app-shell">
      <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
      <header className="site-header">
        <button className="brand" onClick={() => setView("home")}><span className="brand-mark"><Crown size={21}/></span><span> <b>NAVIDEÑO</b></span></button>
        <div className="header-actions"><span className="live-pill"><i/> </span><button className="icon-button" onClick={() => setSound(!sound)} title="Sonido">{sound ? <Volume2/> : <VolumeX/>}</button>{view !== "home" && <button className="icon-button" onClick={reset} title="Reiniciar torneo"><RotateCcw/></button>}</div>
      </header>

      {view === "home" && <main className="hero">
        <div className="hero-copy"><span className="eyebrow gold"><Sparkles size={14}/> POSADA</span><h1>La suerte<br/>está <em>en tus cartas.</em></h1><p>Nueve cartas. Premios ocultos. Dos vidas. Una oportunidad para llegar a la gran final.</p><button className="primary-button hero-cta" onClick={() => setView("setup")}>Preparar el casino <span>→</span></button><div className="hero-meta"><span><Users size={15}/> Equipos de 4</span><span><Trophy size={15}/> Premio mayor configurable</span></div></div>
        <div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-card card-back-hero">✦<b>CN</b>✦</div><div className="hero-card card-face-hero"><Crown size={48}/><b>PREMIO</b><strong>$200</strong></div><div className="hero-chip">♠</div><div className="hero-spark">✦</div></div>
        <div className="rules-strip"><div><strong>09</strong><span>CARTAS</span></div><div><strong>02</strong><span>VIDAS</span></div><div><strong>$300</strong><span>PREMIOS EN CARTAS</span></div><div><strong>01</strong><span>PASE A LA FINAL</span></div></div>
      </main>}

      {view === "setup" && <TeamSetup onStart={startTournament} onBack={() => setView("home")} />}
      {view === "game" && activeTeam && <main className="game-page"><GameBoard key={`${activeTeam.id}-${pairIndex}-${activeTeamIndex}`} team={activeTeam} pairNumber={pairIndex + 1} prize={prize} onDraw={draw} onContinue={finishTeam} onFinish={finishTeam}/></main>}
      {view === "final" && activeFinalTeam && <main className="final-page"><FinalGame team={activeFinalTeam} prize={prize} onComplete={finishFinal}/></main>}
      {view === "results" && <main className="results-page glass"><PartyPopper size={44} className="gold-icon"/><span className="eyebrow gold">FIN DEL TORNEO</span><h1>{teams.find((t) => t.id === champion && t.status === "champion")?.name || "Resultados del casino"}</h1><p>Resumen de premios y resultados de la noche.</p><div className="results-list">{[...teams].sort((a,b)=>b.total-a.total).map((t,i)=><div className="result-row" key={t.id}><span className="rank">{i+1}</span><div><b>{t.name}</b><small>{t.members.join(" · ")}</small></div><strong>${t.total.toLocaleString("es-MX")}</strong><span className={`status-tag ${t.status}`}>{t.status === "champion" ? "CAMPEÓN" : t.status === "eliminated" ? "ELIMINADO" : t.status === "final_lost" ? "FINAL" : t.status.toUpperCase()}</span></div>)}</div><button className="primary-button" onClick={reset}>Nuevo torneo <RotateCcw size={17}/></button></main>}
      <footer className="site-footer"><span>CASINO NAVIDEÑO © 2026</span><span>JUEGA EN FAMILIA · SOLO POR DIVERSIÓN</span></footer>
    </div>
  );
}