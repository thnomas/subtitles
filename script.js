let currentFreq = [];
let sentences = [];

const knownWords = new Set(
  JSON.parse(localStorage.getItem("knownWords") || "[]"),
);

function saveKnownWords() {
  localStorage.setItem("knownWords", JSON.stringify([...knownWords]));
}

document.getElementById("hideKnown").addEventListener("change", () => {
  displayResults(currentFreq);
});

/* -------------------- STOPWORDS -------------------- */

const stopwords = new Set([
  "agus",
  "an",
  "na",
  "a",
  "ar",
  "ag",
  "as",
  "chuig",
  "do",
  "faoi",
  "i",
  "le",
  "ó",
  "roimh",
  "trí",
  "um",
  "ach",
  "nó",
  "mar",
  "go",
  "gur",
  "nach",
  "ní",
  "níl",
  "bhí",
  "beidh",
  "bheidh",
  "atá",
  "raibh",
  "bhfuil",
  "seo",
  "sin",
  "siúd",
  "mé",
  "tú",
  "sé",
  "sí",
  "muid",
  "sinn",
  "sibh",
  "siad",
  "mo",
  "do",
  "a",
  "ár",
  "bhur",
  "a",
  "ann",
  "ansin",
  "anseo",
  "is",
  "ba",
  "gur",
  "ab",
  "ea",
  "xtimestampmaplocalmpegts",
]);

const stopwords_names = new Set([
  "joe",
  "john",
  "david",
  "berni",
  "risteárd",
  "laoise",
  "caitríona",
  "imelda",
  "míchíl",
  "áine",
  "penny",
  "micheál",
  "thaidhg",
  "vince",
  "evan",
  "vera",
  "tadhg",
  "mhichíl",
  "colm",
  "mhalachaí",
  "malachaí",
  "harry",
  "maeve",
  "natasha",
  "sonny",
]);

const irishPrepositionalPronouns = new Set([
  "agam",
  "agat",
  "aige",
  "aici",
  "againn",
  "agaibh",
  "acu",
  "orm",
  "ort",
  "air",
  "uirthi",
  "orainn",
  "oraibh",
  "orthu",
  "asam",
  "asat",
  "asta",
  "aisti",
  "asainn",
  "asaibh",
  "astu",
  "chugam",
  "chugat",
  "chuige",
  "chugainn",
  "chugaibh",
  "chucu",
  "díom",
  "díot",
  "de",
  "di",
  "dínn",
  "díbh",
  "díobh",
  "dom",
  "duit",
  "dó",
  "di",
  "dúinn",
  "daoibh",
  "dóibh",
  "fúm",
  "fút",
  "faoi",
  "fúithi",
  "fúinn",
  "fúibh",
  "fúthu",
  "ionam",
  "ionat",
  "ann",
  "inti",
  "ionainn",
  "ionaibh",
  "intu",
  "liom",
  "leat",
  "leis",
  "léi",
  "linn",
  "libh",
  "leo",
  "uaim",
  "uait",
  "uaidh",
  "uaithi",
  "uainn",
  "uaibh",
  "uathu",
]);

/* -------------------- FILE PROCESSING -------------------- */

async function processFile() {
  const fileInput = document.getElementById("fileInput");

  if (!fileInput.files.length) {
    alert("Upload a VTT file");
    return;
  }

  const file = fileInput.files[0];
  const text = await file.text();

  sentences = extractSentences(text);

  const words = extractWords(text);
  currentFreq = wordFrequency(words);

  displayResults(currentFreq);
}

/* -------------------- TEXT EXTRACTION -------------------- */

function cleanSubtitleLines(vtt) {
  return vtt.split("\n").filter((line) => {
    line = line.trim();

    if (!line) return false;
    if (line === "WEBVTT") return false;
    if (line.includes("-->")) return false;
    if (/^\d+$/.test(line)) return false;

    return true;
  });
}

function extractWords(vtt) {
  const lines = cleanSubtitleLines(vtt);

  const text = lines.join(" ");

  return text
    .toLowerCase()
    .replace(/[^\p{L}\s']/gu, "")
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .filter((w) => !stopwords.has(w))
    .filter((w) => !stopwords_names.has(w))
    .filter((w) => !irishPrepositionalPronouns.has(w));
}

function extractSentences(vtt) {
  const lines = cleanSubtitleLines(vtt);

  const text = lines.join(" ");

  return text.match(/[^.!?]+[.!?]?/g)?.map((s) => s.trim()) || [];
}

function getExampleSentence(word) {
  const lower = word.toLowerCase();

  for (const sentence of sentences) {
    if (sentence.toLowerCase().includes(lower)) {
      return sentence;
    }
  }

  return "";
}

/* -------------------- WORD FREQUENCY -------------------- */

function wordFrequency(words) {
  const freq = {};

  for (const w of words) {
    if (!w) continue;
    freq[w] = (freq[w] || 0) + 1;
  }

  return Object.entries(freq).sort((a, b) => b[1] - a[1]);
}

/* -------------------- DISPLAY -------------------- */

function displayResults(freq) {
  const ul = document.getElementById("results");
  const hideKnown = document.getElementById("hideKnown").checked;

  ul.innerHTML = "";

  for (const [word, count] of freq) {
    if (hideKnown && knownWords.has(word)) continue;

    const li = document.createElement("li");

    const link = document.createElement("a");
    link.href = `https://www.teanglann.ie/en/fgb/${encodeURIComponent(word)}`;
    link.textContent = word;
    link.target = "_blank";

    const button = document.createElement("button");
    button.textContent = "✓";
    button.className = "known-btn";

    if (knownWords.has(word)) li.classList.add("known");

    button.onclick = () => toggleKnown(word, li);

    li.appendChild(link);
    li.append(` (${count}) `);
    li.appendChild(button);

    const exampleSentence = getExampleSentence(word);

    if (exampleSentence) {
      const example = document.createElement("div");
      example.className = "example-sentence";
      example.textContent = `"${exampleSentence}"`;

      li.appendChild(example);
    }

    ul.appendChild(li);
  }
}

/* -------------------- KNOWN WORD TOGGLE -------------------- */

function toggleKnown(word, li) {
  if (knownWords.has(word)) {
    knownWords.delete(word);
    li.classList.remove("known");
  } else {
    knownWords.add(word);
    li.classList.add("known");
  }

  saveKnownWords();
}
