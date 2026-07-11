export const TEAMS = {
  "Argentina":       { rank: 1,   pts: 1844.93, flag: "🇦🇷" },
  "France":          { rank: 2,   pts: 1843.87, flag: "🇫🇷" },
  "Belgium":         { rank: 3,   pts: 1816.71, flag: "🇧🇪" },
  "England":         { rank: 4,   pts: 1794.06, flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  "Brazil":          { rank: 5,   pts: 1782.15, flag: "🇧🇷" },
  "Portugal":        { rank: 6,   pts: 1764.29, flag: "🇵🇹" },
  "Netherlands":     { rank: 7,   pts: 1756.34, flag: "🇳🇱" },
  "Spain":           { rank: 8,   pts: 1750.27, flag: "🇪🇸" },
  "Croatia":         { rank: 9,   pts: 1728.92, flag: "🇭🇷" },
  "Italy":           { rank: 10,  pts: 1727.47, flag: "🇮🇹" },
  "USA":             { rank: 11,  pts: 1716.44, flag: "🇺🇸" },
  "Colombia":        { rank: 12,  pts: 1714.65, flag: "🇨🇴" },
  "Morocco":         { rank: 13,  pts: 1706.13, flag: "🇲🇦" },
  "Uruguay":         { rank: 14,  pts: 1701.59, flag: "🇺🇾" },
  "Mexico":          { rank: 15,  pts: 1679.59, flag: "🇲🇽" },
  "Germany":         { rank: 16,  pts: 1676.76, flag: "🇩🇪" },
  "Wales":           { rank: 19,  pts: 1649.18, flag: "🏴󠁧󠁢󠁷󠁬󠁳󠁿" },
  "Senegal":         { rank: 20,  pts: 1644.15, flag: "🇸🇳" },
  "Switzerland":     { rank: 21,  pts: 1638.85, flag: "🇨🇭" },
  "Denmark":         { rank: 22,  pts: 1635.41, flag: "🇩🇰" },
  "Japan":           { rank: 23,  pts: 1630.77, flag: "🇯🇵" },
  "Ukraine":         { rank: 24,  pts: 1619.07, flag: "🇺🇦" },
  "Korea Republic":  { rank: 25,  pts: 1611.62, flag: "🇰🇷" },
  "Poland":          { rank: 26,  pts: 1607.93, flag: "🇵🇱" },
  "Australia":       { rank: 27,  pts: 1595.01, flag: "🇦🇺" },
  "Sweden":          { rank: 29,  pts: 1578.91, flag: "🇸🇪" },
  "Tunisia":         { rank: 30,  pts: 1571.23, flag: "🇹🇳" },
  "Peru":            { rank: 31,  pts: 1565.93, flag: "🇵🇪" },
  "Austria":         { rank: 32,  pts: 1558.75, flag: "🇦🇹" },
  "Serbia":          { rank: 33,  pts: 1555.17, flag: "🇷🇸" },
  "Egypt":           { rank: 34,  pts: 1551.20, flag: "🇪🇬" },
  "Algeria":         { rank: 35,  pts: 1547.82, flag: "🇩🇿" },
  "Chile":           { rank: 36,  pts: 1544.73, flag: "🇨🇱" },
  "Turkey":          { rank: 38,  pts: 1527.29, flag: "🇹🇷" },
  "Scotland":        { rank: 39,  pts: 1523.84, flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿" },
  "Nigeria":         { rank: 40,  pts: 1520.33, flag: "🇳🇬" },
  "Czech Republic":  { rank: 41,  pts: 1515.02, flag: "🇨🇿" },
  "Cameroon":        { rank: 43,  pts: 1507.54, flag: "🇨🇲" },
  "Ecuador":         { rank: 44,  pts: 1505.34, flag: "🇪🇨" },
  "Costa Rica":      { rank: 49,  pts: 1476.65, flag: "🇨🇷" },
  "Ivory Coast":     { rank: 53,  pts: 1461.93, flag: "🇨🇮" },
  "Venezuela":       { rank: 55,  pts: 1452.14, flag: "🇻🇪" },
  "Saudi Arabia":    { rank: 56,  pts: 1449.85, flag: "🇸🇦" },
  "Mali":            { rank: 57,  pts: 1447.39, flag: "🇲🇱" },
  "Qatar":           { rank: 58,  pts: 1441.07, flag: "🇶🇦" },
  "Ghana":           { rank: 60,  pts: 1436.03, flag: "🇬🇭" },
  "Iraq":            { rank: 64,  pts: 1421.93, flag: "🇮🇶" },
  "South Africa":    { rank: 67,  pts: 1410.85, flag: "🇿🇦" },
  "Bolivia":         { rank: 81,  pts: 1371.24, flag: "🇧🇴" },
  "Paraguay":        { rank: 63,  pts: 1423.58, flag: "🇵🇾" },
  "Iran":            { rank: 24,  pts: 1623.41, flag: "🇮🇷" },
  "Pakistan":        { rank: 200, pts: 891.24,  flag: "🇵🇰" },
};

const SCALER_MIN   = [-209, -1757.0, -0.8999999999999999, 0.0, 1.0, 1.0, 1.0, 1.0];
const SCALER_SCALE = [1/419, 1/3349, 1/1.8, 1.0, 1/210, 1/210, 1/2163, 1/2163];

let session = null;

async function loadORT() {
  if (window.ort) return window.ort;
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/ort.min.js";
    script.onload = () => resolve(window.ort);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

async function getSession() {
  if (session) return session;
  const ort = await loadORT();
  ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/";
  session = await ort.InferenceSession.create("/scorenet.onnx");
  return session;
}

function softmax(arr) {
  const max = Math.max(...arr);
  const exps = arr.map(v => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map(v => v / sum);
}

export async function predictMatch(teamA, teamB, neutral = true) {
  const a = TEAMS[teamA];
  const b = TEAMS[teamB];
  if (!a || !b) return null;

  const hf = Math.max(0.3, Math.min(0.9, 1 - a.rank / 220));
  const af = Math.max(0.3, Math.min(0.9, 1 - b.rank / 220));

  const raw = [
    a.rank - b.rank, a.pts - b.pts, hf - af,
    neutral ? 1.0 : 0.0,
    a.rank, b.rank, a.pts, b.pts,
  ];

  const scaled = raw.map((v, i) => (v - SCALER_MIN[i]) * SCALER_SCALE[i]);

  const ort  = await loadORT();
  const sess = await getSession();
  const tensor = new ort.Tensor("float32", Float32Array.from(scaled), [1, 8]);
  const output = await sess.run({ features: tensor });
  const logits = Array.from(output.logits.data);
  const [awayWin, draw, homeWin] = softmax(logits);

  const maxProb = Math.max(homeWin, draw, awayWin);
  return {
    homeWin, draw, awayWin,
    winner:     homeWin === maxProb ? teamA : awayWin === maxProb ? teamB : "Draw",
    teamAStats: a,
    teamBStats: b,
    ptsDiff:    Math.abs(a.pts - b.pts).toFixed(0),
  };
}
