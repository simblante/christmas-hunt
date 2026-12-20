const Scoring = (() => {
  function calculate({ level, timeLimit, timeLeft, mistakes, hintsUsed }) {
    const BASE = 1000;
    const timeBonus = Math.round((timeLeft / timeLimit) * 500);
    const mistakePenalty = mistakes * 20;
    const hintPenalty = hintsUsed * 80;
    const difficultyBonus = Math.round((level - 1) * 25);
    const raw = BASE + timeBonus - mistakePenalty - hintPenalty + difficultyBonus;
    const score = Math.max(0, Math.min(2000, raw));

    let stars = 1;
    if (score >= 1300 && mistakes <= 3 && hintsUsed === 0) stars = 3;
    else if (score >= 1000 && mistakes <= 10) stars = 2;

    return { score, stars };
  }
  return { calculate };
})();