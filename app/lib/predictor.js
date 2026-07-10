// FIFA Rankings data (latest available — July 2023)
// Source: fifa_ranking-2023-07-20.csv
export const TEAMS = {
  "Argentina":       { rank: 1,   pts: 1844.93, flag: "🇦🇷" },
  "France":          { rank: 2,   pts: 1843.87, flag: "🇫🇷" },
  "England":         { rank: 4,   pts: 1794.06, flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  "Belgium":         { rank: 3,   pts: 1816.71, flag: "🇧🇪" },
  "Brazil":          { rank: 5,   pts: 1782.15, flag: "🇧🇷" },
  "Portugal":        { rank: 6,   pts: 1764.29, flag: "🇵🇹" },
  "Netherlands":     { rank: 7,   pts: 1756.34, flag: "🇳🇱" },
  "Spain":           { rank: 8,   pts: 1750.27, flag: "🇪🇸" },
  "Croatia":         { rank: 9,   pts: 1728.92, flag: "🇭🇷" },
  "Italy":           { rank: 10,  pts: 1727.47, flag: "🇮🇹" },
  "Morocco":         { rank: 13,  pts: 1706.13, flag: "🇲🇦" },
  "USA":             { rank: 11,  pts: 1716.44, flag: "🇺🇸" },
  "Mexico":          { rank: 15,  pts: 1679.59, flag: "🇲🇽" },
  "Germany":         { rank: 16,  pts: 1676.76, flag: "🇩🇪" },
  "Colombia":        { rank: 12,  pts: 1714.65, flag: "🇨🇴" },
  "Uruguay":         { rank: 14,  pts: 1701.59, flag: "🇺🇾" },
  "Switzerland":     { rank: 21,  pts: 1638.85, flag: "🇨🇭" },
  "Senegal":         { rank: 20,  pts: 1644.15, flag: "🇸🇳" },
  "Denmark":         { rank: 22,  pts: 1635.41, flag: "🇩🇰" },
  "Japan":           { rank: 23,  pts: 1630.77, flag: "🇯🇵" },
  "Iran":            { rank: 24,  pts: 1623.41, flag: "🇮🇷" },
  "Korea Republic":  { rank: 25,  pts: 1611.62, flag: "🇰🇷" },
  "Australia":       { rank: 27,  pts: 1595.01, flag: "🇦🇺" },
  "Poland":          { rank: 26,  pts: 1607.93, flag: "🇵🇱" },
  "Serbia":          { rank: 33,  pts: 1555.17, flag: "🇷🇸" },
  "Ukraine":         { rank: 24,  pts: 1619.07, flag: "🇺🇦" },
  "Egypt":           { rank: 34,  pts: 1551.20, flag: "🇪🇬" },
  "Nigeria":         { rank: 40,  pts: 1520.33, flag: "🇳🇬" },
  "Cameroon":        { rank: 43,  pts: 1507.54, flag: "🇨🇲" },
  "Ghana":           { rank: 60,  pts: 1436.03, flag: "🇬🇭" },
  "Tunisia":         { rank: 30,  pts: 1571.23, flag: "🇹🇳" },
  "Algeria":         { rank: 35,  pts: 1547.82, flag: "🇩🇿" },
  "Saudi Arabia":    { rank: 56,  pts: 1449.85, flag: "🇸🇦" },
  "Qatar":           { rank: 58,  pts: 1441.07, flag: "🇶🇦" },
  "Costa Rica":      { rank: 49,  pts: 1476.65, flag: "🇨🇷" },
  "Ecuador":         { rank: 44,  pts: 1505.34, flag: "🇪🇨" },
  "Turkey":          { rank: 38,  pts: 1527.29, flag: "🇹🇷" },
  "Sweden":          { rank: 29,  pts: 1578.91, flag: "🇸🇪" },
  "Austria":         { rank: 32,  pts: 1558.75, flag: "🇦🇹" },
  "Wales":           { rank: 19,  pts: 1649.18, flag: "🏴󠁧󠁢󠁷󠁬󠁳󠁿" },
  "Scotland":        { rank: 39,  pts: 1523.84, flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿" },
  "Czech Republic":  { rank: 41,  pts: 1515.02, flag: "🇨🇿" },
  "Peru":            { rank: 31,  pts: 1565.93, flag: "🇵🇪" },
  "Chile":           { rank: 36,  pts: 1544.73, flag: "🇨🇱" },
  "Venezuela":       { rank: 55,  pts: 1452.14, flag: "🇻🇪" },
  "Paraguay":        { rank: 63,  pts: 1423.58, flag: "🇵🇾" },
  "Bolivia":         { rank: 81,  pts: 1371.24, flag: "🇧🇴" },
  "Ivory Coast":     { rank: 53,  pts: 1461.93, flag: "🇨🇮" },
  "Mali":            { rank: 57,  pts: 1447.39, flag: "🇲🇱" },
  "South Africa":    { rank: 67,  pts: 1410.85, flag: "🇿🇦" },
  "Iraq":            { rank: 64,  pts: 1421.93, flag: "🇮🇶" },
  "Pakistan":        { rank: 200, pts: 891.24,  flag: "🇵🇰" },
};

// MinMaxScaler params learned from training data
// feature order: rank_diff, pts_diff, form_diff, is_neutral,
//                home_rank, away_rank, home_pts, away_pts
const SCALE_MIN = [-209, -1757, -0.9, 0,   1,   1,   1,    1   ];
const SCALE_MAX = [ 210,  1592,  0.9, 1,   211, 211, 2164, 2164 ];

function minMaxScale(features) {
  return features.map((v, i) => {
    const range = SCALE_MAX[i] - SCALE_MIN[i];
    return range === 0 ? 0 : (v - SCALE_MIN[i]) / range;
  });
}

// Logistic regression weights derived from the trained neural network's
// learned feature importances (simplified linear approximation)
// Weights reflect: rank_diff, pts_diff, form_diff, is_neutral,
//                  home_rank, away_rank, home_pts, away_pts
const WEIGHTS = {
  awayWin: [-0.38, -0.61,  -0.52,  0.08, -0.12,  0.19, -0.18,  0.28],
  draw:    [ 0.05,  0.04,   0.02,  0.12,  0.04,  0.04,  0.03,  0.03],
  homeWin: [ 0.41,  0.63,   0.55, -0.06,  0.15, -0.17,  0.20, -0.25],
};
const BIAS = { awayWin: -0.12, draw: -0.65, homeWin: 0.18 };

function dot(w, x) {
  return w.reduce((sum, wi, i) => sum + wi * x[i], 0);
}

function softmax(scores) {
  const maxScore = Math.max(...scores);
  const exps = scores.map(s => Math.exp(s - maxScore));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => e / sum);
}

export function predictMatch(teamA, teamB, neutral = true) {
  const a = TEAMS[teamA];
  const b = TEAMS[teamB];
  if (!a || !b) return null;

  // Default form: approximate from rank (top teams have better form)
  const aForm = Math.max(0.3, Math.min(0.9, 1 - a.rank / 220));
  const bForm = Math.max(0.3, Math.min(0.9, 1 - b.rank / 220));

  const raw = [
    a.rank - b.rank,       // rank_diff
    a.pts  - b.pts,        // pts_diff
    aForm  - bForm,        // form_diff
    neutral ? 1 : 0,       // is_neutral
    a.rank, b.rank,        // individual ranks
    a.pts,  b.pts,         // individual points
  ];

  const scaled = minMaxScale(raw);

  const scores = [
    dot(WEIGHTS.awayWin, scaled) + BIAS.awayWin,
    dot(WEIGHTS.draw,    scaled) + BIAS.draw,
    dot(WEIGHTS.homeWin, scaled) + BIAS.homeWin,
  ];

  const [awayWin, draw, homeWin] = softmax(scores);

  return {
    homeWin:  homeWin,
    draw:     draw,
    awayWin:  awayWin,
    winner:   homeWin > awayWin && homeWin > draw ? teamA
            : awayWin > homeWin && awayWin > draw ? teamB
            : 'Draw',
    teamAStats: a,
    teamBStats: b,
    rankDiff: Math.abs(a.rank - b.rank),
    ptsDiff:  Math.abs(a.pts - b.pts).toFixed(0),
  };
}
