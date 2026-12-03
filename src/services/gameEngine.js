export const CARD_TYPES = {
  PRIZE_100: "prize100",
  PRIZE_200: "prize200",
  FINAL_PASS: "final",
  GAME_OVER: "gameover"
};

export function createDeck(random = Math.random) {
  const cards = [
    { type: CARD_TYPES.PRIZE_100, amount: 100, label: "$100", title: "Premio" },
    { type: CARD_TYPES.PRIZE_200, amount: 200, label: "$200", title: "Premio" },
    { type: CARD_TYPES.FINAL_PASS, amount: 0, label: "FINAL", title: "Pase a la final" },
    ...Array.from({ length: 6 }, () => ({
      type: CARD_TYPES.GAME_OVER, amount: 0, label: "GAME OVER", title: "Pierde una vida"
    }))
  ];

  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards.map((card, index) => ({ ...card, id: `${Date.now()}-${index}-${Math.random()}` }));
}

export function createTeam(name, members) {
  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    members: members.map((member) => member.trim()),
    currentMemberIndex: 0,
    lives: 2,
    total: 0,
    status: "playing",
    history: [],
    deck: createDeck(),
    revealed: null
  };
}

export function currentMember(team) {
  return team.members[team.currentMemberIndex] || team.name;
}

export function drawCard(team, selectedCardId) {
  if (team.status !== "playing") return { team, result: null };
  let deck = team.deck;
  if (deck.length === 0) deck = createDeck();

  const selectedIndex = deck.findIndex((card) => card.id === selectedCardId);
  if (selectedIndex < 0) return { team, result: null };
  const picked = deck[selectedIndex];
  const remaining = deck.filter((card) => card.id !== selectedCardId);
  const next = {
    ...team,
    deck: remaining,
    revealed: picked,
    history: [...team.history, { type: picked.type, amount: picked.amount, member: currentMember(team), at: new Date().toISOString() }]
  };

  if (picked.type === CARD_TYPES.PRIZE_100 || picked.type === CARD_TYPES.PRIZE_200) {
    next.total += picked.amount;
    next.currentMemberIndex = (team.currentMemberIndex + 1) % team.members.length;
    return { team: next, result: picked };
  }

  if (picked.type === CARD_TYPES.GAME_OVER) {
    next.lives -= 1;
    if (next.lives <= 0) {
      next.lives = 0;
      next.total = 0;
      next.status = "eliminated";
    }
    next.currentMemberIndex = (team.currentMemberIndex + 1) % team.members.length;
    return { team: next, result: picked };
  }

  next.status = "final";
  return { team: next, result: picked };
}

export function settleFinal(team, won, prize) {
  if (team.status !== "final") return team;
  return {
    ...team,
    status: won ? "champion" : "final_lost",
    finalPrize: won ? Number(prize) : 0,
    total: won ? team.total + Number(prize) : 0
  };
}

export function createTournamentPairs(teams) {
  const shuffled = [...teams].sort(() => Math.random() - 0.5);
  const pairs = [];
  for (let i = 0; i < shuffled.length; i += 2) {
    pairs.push({
      id: crypto.randomUUID(),
      teams: shuffled.slice(i, i + 2).map((team) => team.id),
      bye: shuffled.length % 2 === 1 && i === shuffled.length - 1
    });
  }
  return pairs;
}