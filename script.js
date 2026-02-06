const wordInput = document.getElementById("wordInput");
const searchBtn = document.getElementById("searchBtn");

const wordTitle = document.getElementById("wordTitle");
const phoneticText = document.getElementById("phoneticText");
const meaningText = document.getElementById("meaningText");
const exampleText = document.getElementById("exampleText");
const posText = document.getElementById("posText");
const synonymsText = document.getElementById("synonymsText");

const errorText = document.getElementById("errorText");
const soundBtn = document.getElementById("soundBtn");

let audio = null;

// ===== THEME TOGGLE =====
const themeBtn = document.getElementById("themeBtn");

function setTheme(theme) {
  if (theme === "light") {
    document.body.classList.add("light");
    themeBtn.innerHTML = `<i class="fa-solid fa-sun"></i>`;
  } else {
    document.body.classList.remove("light");
    themeBtn.innerHTML = `<i class="fa-solid fa-moon"></i>`;
  }
  localStorage.setItem("lexiglow-theme", theme);
}

themeBtn.addEventListener("click", () => {
  const isLight = document.body.classList.contains("light");
  setTheme(isLight ? "dark" : "light");
});

// Load saved theme
const savedTheme = localStorage.getItem("lexiglow-theme") || "dark";
setTheme(savedTheme);

// ===== DICTIONARY SEARCH =====
async function searchWord() {
  const word = wordInput.value.trim();

  errorText.textContent = "";
  soundBtn.disabled = true;
  audio = null;

  if (!word) {
    errorText.textContent = "Please type a word to search 😊";
    return;
  }

  wordTitle.textContent = "Searching...";
  phoneticText.textContent = "";
  meaningText.textContent = "";
  exampleText.textContent = "";
  posText.textContent = "-";
  synonymsText.textContent = "-";

  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    const data = await res.json();

    if (!Array.isArray(data)) {
      wordTitle.textContent = word;
      errorText.textContent = "Word not found. Try another word 😅";
      return;
    }

    const entry = data[0];

    wordTitle.textContent = entry.word || word;

    // phonetic
    phoneticText.textContent = entry.phonetic || "";

    // meanings
    const meaningObj = entry.meanings?.[0];
    const definitionObj = meaningObj?.definitions?.[0];

    meaningText.textContent = definitionObj?.definition || "No definition available.";
    exampleText.textContent = definitionObj?.example || "No example found.";
    posText.textContent = meaningObj?.partOfSpeech || "-";

    // synonyms
    const synonyms = definitionObj?.synonyms || meaningObj?.synonyms || [];
    synonymsText.textContent = synonyms.length ? synonyms.slice(0, 6).join(", ") : "-";

    // audio
    const audioObj = entry.phonetics?.find(p => p.audio);
    if (audioObj?.audio) {
      audio = new Audio(audioObj.audio);
      soundBtn.disabled = false;
    }

  } catch (err) {
    wordTitle.textContent = "Error";
    errorText.textContent = "Network error. Check your internet and try again.";
  }
}

searchBtn.addEventListener("click", searchWord);

wordInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    searchWord();
  }
});

soundBtn.addEventListener("click", () => {
  if (audio) audio.play();
});
