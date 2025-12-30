/* ================= GLOBAL ================= */
let questions = [];
let index = 0;

let autoNextTimeout = null;
let countdownInterval = null;

const LEARN_DELAY = 15; // ⏱ 15 saniye

const params = new URLSearchParams(window.location.search);
const learnMode = params.get("mode"); // normal | wrong

/* ================= LOAD QUESTIONS ================= */
if (learnMode === "wrong") {
    // ❌ Yanlışlardan öğrenme modu
    const stored = localStorage.getItem("wrongQuestions");

    if (stored) {
        questions = JSON.parse(stored);
    } else {
        questions = [];
    }
} else {
    // 📚 Normal öğrenme modu
    fetch("learn-questions.json")
        .then(res => res.json())
        .then(data => {
            questions = data;
        });
}

/* ================= START MODES ================= */
function startOrdered() {
    index = 0;
    loadQuestion();
}

function startRandom() {
    shuffle(questions);
    index = 0;
    loadQuestion();
}

/* ================= LOAD QUESTION ================= */
function loadQuestion() {
    clearTimers();

    if (questions.length === 0) {
        showFinish();
        return;
    }

    const q = questions[index];

    document.getElementById("qText").innerText = q.question;

    const opts = document.getElementById("options");
    opts.innerHTML = "";

    q.options.forEach((opt, i) => {
        const div = document.createElement("div");
        div.className = "option";
        div.innerText = opt;

        div.onclick = () => handleAnswer(q, i);

        opts.appendChild(div);
    });
}

/* ================= HANDLE ANSWER ================= */
function handleAnswer(q, selected) {
    const opts = document.querySelectorAll(".option");

    opts.forEach((o, i) => {
        o.onclick = null;

        if (i === q.answer) o.classList.add("correct");
        if (i === selected && i !== q.answer) o.classList.add("wrong");
    });

    // 🧠 Açıklama
    if (q.explanation) {
        const exp = document.createElement("div");
        exp.className = "explanation";
        exp.id = "learnExplanation";
        exp.innerText = "🧠 " + q.explanation;
        document.getElementById("options").appendChild(exp);
    }

    startCountdown();
}

/* ================= COUNTDOWN ================= */
function startCountdown() {
    let remaining = LEARN_DELAY;

    const counter = document.createElement("div");
    counter.id = "learnCountdown";
    counter.className = "explanation";
    counter.style.marginTop = "10px";
    counter.innerText = `⏱ ${remaining} saniye sonra yeni soruya geçilecek`;

    document.getElementById("options").appendChild(counter);

    countdownInterval = setInterval(() => {
        remaining--;
        counter.innerText = `⏱ ${remaining} saniye sonra yeni soruya geçilecek`;

        if (remaining <= 0) {
            clearInterval(countdownInterval);
        }
    }, 1000);

    autoNextTimeout = setTimeout(() => {
        index++;
        if (index < questions.length) {
            loadQuestion();
        } else {
            showFinish();
        }
    }, LEARN_DELAY * 1000);
}

/* ================= FINISH ================= */
function showFinish() {
    clearTimers();

    document.getElementById("qText").innerText =
        learnMode === "wrong"
            ? "🎉 Yanlışlardan Öğrenme Tamamlandı!"
            : "🎉 Öğrenme Modu Tamamlandı!";

    document.getElementById("options").innerHTML = `
        <p class="explanation">
            ${
                learnMode === "wrong"
                    ? "Yanlış yaptığın tüm soruları tekrar ettin. Harika ilerleme! 💪"
                    : "Tüm soruları tamamladın. Harika iş çıkardın 💪"
            }
        </p>
        <button onclick="location.href='index.html'">
            Ana Menüye Dön
        </button>
    `;
}

/* ================= UTIL ================= */
function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

function clearTimers() {
    clearTimeout(autoNextTimeout);
    clearInterval(countdownInterval);
}
