/* ================= GLOBAL ================= */
let questions = [];
let index = 0;
let answers = [];

let examDuration = 1800;
let totalTime = 0;
let timer = null;

/* ================= LOAD QUESTIONS ================= */
fetch("questions.json")
    .then(res => res.json())
    .then(data => {
        examDuration = data.examDuration || 1800;
        questions = data.questions;
        answers = new Array(questions.length).fill(null);

        startExam();
    });

/* ================= START EXAM ================= */
function startExam() {
    totalTime = examDuration;
    updateTimer();
    startTimer();
    loadQuestion();
}

/* ================= TIMER ================= */
function updateTimer() {
    document.getElementById("timer").innerText =
        `⏱ ${Math.floor(totalTime / 60)}:${String(totalTime % 60).padStart(2, "0")}`;
}

function startTimer() {
    timer = setInterval(() => {
        totalTime--;
        updateTimer();
        if (totalTime <= 0) finishExam();
    }, 1000);
}

/* ================= QUESTION ================= */
function loadQuestion() {
    const q = questions[index];

    document.getElementById("qText").innerText = q.question;
    document.getElementById("difficulty").innerText = q.difficulty.toUpperCase();

    const opts = document.getElementById("options");
    opts.innerHTML = "";

    q.options.forEach((opt, i) => {
        const div = document.createElement("div");
        div.className = "option";
        div.innerText = opt;

        if (answers[index] === i) div.classList.add("selected");

        div.onclick = () => {
            answers[index] = i;
            document.querySelectorAll(".option").forEach(o =>
                o.classList.remove("selected")
            );
            div.classList.add("selected");
            renderQuestionBar();
        };

        opts.appendChild(div);
    });

    renderQuestionBar();
    toggleFinishButton();
}

/* ================= QUESTION BAR ================= */
function renderQuestionBar() {
    const bar = document.getElementById("questionBar");
    bar.innerHTML = "";

    questions.forEach((_, i) => {
        const btn = document.createElement("button");
        btn.innerText = i + 1;
        btn.className = "q-btn";

        if (i === index) btn.classList.add("active");
        if (answers[i] !== null) btn.classList.add("answered");

        btn.onclick = () => {
            index = i;
            loadQuestion();
        };

        bar.appendChild(btn);
    });
}

/* ================= NAV ================= */
function next() {
    if (index < questions.length - 1) {
        index++;
        loadQuestion();
    }
}

function prev() {
    if (index > 0) {
        index--;
        loadQuestion();
    }
}

/* ================= FINISH BUTTON ================= */
function toggleFinishButton() {
    const nextBtn = document.getElementById("nextBtn");
    const finishBtn = document.getElementById("finishBtn");

    if (index === questions.length - 1) {
        nextBtn.style.display = "none";
        finishBtn.style.display = "inline-block";
    } else {
        nextBtn.style.display = "inline-block";
        finishBtn.style.display = "none";
    }
}

/* ================= ONAY MODALI ================= */
function openFinishConfirm() {
    const blankCount = answers.filter(a => a === null).length;

    const text = blankCount > 0
        ? `🚩 ${blankCount} soruyu boş bıraktın. Sınavı bitirmek istediğine emin misin?`
        : "Tüm soruları cevapladın. Sınavı bitirmek istediğine emin misin?";

    document.getElementById("finishConfirmText").innerText = text;
    document.getElementById("finishConfirmModal").style.display = "flex";
}

function closeFinishConfirm() {
    document.getElementById("finishConfirmModal").style.display = "none";
}

function confirmFinishExam() {
    document.getElementById("finishConfirmModal").style.display = "none";
    finishExam();
}

/* ================= FINISH EXAM ================= */
function finishExam() {
    clearInterval(timer);

    document.getElementById("examContainer").style.display = "none";
    document.getElementById("resultContainer").style.display = "block";

    let correct = 0;
    const list = document.getElementById("resultList");
    list.innerHTML = "";

    questions.forEach((q, i) => {
        const isCorrect = answers[i] === q.answer;
        if (isCorrect) correct++;

        list.innerHTML += `
            <div class="result-item">
        <strong>${i + 1}. ${q.question}</strong><br>
        <span class="${isCorrect ? "correct" : "wrong"}">
            Senin Cevabın: ${answers[i] !== null ? q.options[answers[i]] : "Boş"}
        </span><br>
        <span class="correct">
            Doğru Cevap: ${q.options[q.answer]}
        </span><br>
        <button class="goto-btn" onclick="openQuestionPreview(${i})">
            🔎 Soruyu Gör
        </button>
    </div>
    `
    });

    

    document.getElementById("scoreBox").innerText =
        `Puan: ${correct} / ${questions.length}`;



        // ❌ Yanlış yapılan soruları kaydet (tekrar öğrenme için)
const wrongQuestions = questions.filter((q, i) => answers[i] !== q.answer);

localStorage.setItem(
    "wrongQuestions",
    JSON.stringify(wrongQuestions)
);
}

function goWrongLearn() {
    window.location.href = "ogrenme.html?mode=wrong";
}


function openQuestionPreview(i) {
    const q = questions[i];
    const userAnswer = answers[i];

    document.getElementById("previewQuestion").innerText =
        `${i + 1}. ${q.question}`;

    const opts = document.getElementById("previewOptions");
    opts.innerHTML = "";

    q.options.forEach((opt, idx) => {
        const div = document.createElement("div");
        div.className = "preview-option";
        div.innerText = opt;

        if (idx === q.answer) div.classList.add("correct");
        if (idx === userAnswer && userAnswer !== q.answer)
            div.classList.add("wrong");
        if (idx === userAnswer) div.classList.add("selected");

        opts.appendChild(div);
    });

    const exp = document.getElementById("previewExplanation");
    if (q.explanation) {
        exp.innerText = "🧠 " + q.explanation;
        exp.style.display = "block";
    } else {
        exp.style.display = "none";
    }

    document.getElementById("questionPreviewModal").style.display = "flex";
}
function closeQuestionPreview() {
    document.getElementById("questionPreviewModal").style.display = "none";
}
