// ----------------------------------------------------------------
// 1. 📍 ประกาศตัวแปรและ DOM Elements ทั้งหมดไว้ข้างบน
// ----------------------------------------------------------------

let score = 0;
let currentQuestion = 0;
let username = "";
let timerInterval;
let timeLeft;
const TIME_LIMIT = 15;

// --- DOM Elements (รวมไว้ที่นี่ทั้งหมด) ---
const bgMusic = document.getElementById("bg-music");
const muteBtn = document.getElementById("mute-btn");

// Modal (Error)
const modalContainer = document.getElementById("modal-container");
const modalOkBtn = document.getElementById("modal-ok-btn");
const modalCloseBtn = document.querySelector(".close-btn"); // (ปุ่มปิดของ Error Modal)
const modalMessage = document.getElementById("modal-message");

// Modal (Tutorial)
const tutorialModal = document.getElementById("tutorial-modal");
// 📍 [FIX 1] แก้ไข: ต้องใช้ .tutorial-close-btn (เป็น Class Selector)
const tutorialCloseBtn = document.querySelector(".tutorial-close-btn"); 
const tutorialOkBtn = document.getElementById("tutorial-ok-btn");

// Game Elements
const timerCountdownEl = document.getElementById("timer-countdown");

// ----------------------------------------------------------------
// 2. 🌟 ส่วนของ Tutorial Modal
// ----------------------------------------------------------------

// Event Listener สำหรับปุ่ม '❔' (ที่สร้างด้วย CSS)
document.getElementById("name-screen").addEventListener("click", (event) => {
    // 📍 [FIX 2] แก้ไข: พิมพ์ผิด getBoundingClientRect
    const rect = event.currentTarget.getBoundingClientRect(); 
  
    // ตรวจสอบว่าคลิกที่มุมขวาบน (ตำแหน่งของ '❔')
    if (event.clientX > (rect.right - 60) && event.clientY < (rect.top + 60)){
        showTutorialModal();
    }
});

function showTutorialModal(){
    if (tutorialModal) tutorialModal.classList.add("active");
}

function closeTutorialModal(){
    // 📍 [FIX 3] แก้ไข: ต้องลบคลาส "active" (ไม่ใช่ "remove")
    if (tutorialModal) tutorialModal.classList.remove("active");
}

// 📍 [FIX 4] แก้ไข: ตรวจสอบว่า tutorialCloseBtn ไม่ใช่ null ก่อน
if (tutorialCloseBtn) {
    tutorialCloseBtn.addEventListener("click", closeTutorialModal);
}

// 📍 [FIX 5] แก้ไข: รวม Event Listener ของ tutorialOkBtn ไว้ที่นี่ที่เดียว
if (tutorialOkBtn) {
    tutorialOkBtn.addEventListener("click", () => {
        localStorage.setItem("hasSeenTutorial", "true");
        closeTutorialModal();
    });
}

// เมื่อโหลดหน้าเว็บ
window.onload = () => {
    // 1. แสดง Tutorial ถ้ายังไม่เคยเห็น
    if (localStorage.getItem("hasSeenTutorial") !== "true"){
        showTutorialModal();
    }
    // 2. พยายามเล่นเพลง
    if (bgMusic && bgMusic.paused && muteBtn && muteBtn.textContent === "🔊"){
        bgMusic.play().catch(error => console.error("Autoplay failed on load:", error));
    }
};


// ----------------------------------------------------------------
// 3. 🚨 ส่วนของ Error Modal
// ----------------------------------------------------------------

if (!modalMessage){
    console.error("ERROR: ไม่พบ id='modal-message' ในHTML!");  
}

function showModal(message) {
    if(modalMessage) modalMessage.textContent = message;
    if(modalContainer) modalContainer.classList.add("active");
}

function closeModal() {
    if(modalContainer) modalContainer.classList.remove("active");
}

if(modalOkBtn) modalOkBtn.addEventListener("click", closeModal);
if(modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);


// ----------------------------------------------------------------
// 4. 🚀 ส่วนของ Game Logic
// ----------------------------------------------------------------

const questions = [
    { question: "แปลง 1101 (Binary) เป็น Decimal?", correctAnswer: 13, answers: [10,13,12,15] },
    { question: "แปลง 15 (Decimal) เป็น Binary?", correctAnswer: "1111", answers: ["1010","1111","1001","1101"] },
    { question: "แปลง A (Hexadecimal) เป็น Decimal?", correctAnswer: 10, answers: [8,10,12,16] },
    { question: "แปลง 1010 (Binary) เป็น Hexadecimal?", correctAnswer: "A", answers: ["B","A","C","D"] }
];

function shuffleArray(array){
    for (let i = array.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    } 
}

function showSection(id) {
    document.querySelectorAll("section").forEach(sec => sec.classList.remove("active"));
    const element = document.getElementById(id);
    if (element) element.classList.add("active");
}

// --- Timer ---
function updateTimer(){
    timeLeft--; 
    if(timerCountdownEl) timerCountdownEl.textContent = timeLeft;

    const timerBar = document.getElementById("timer-bar");
    if (timerBar) {
        const widthPercentage = (timeLeft / TIME_LIMIT) * 100;
        timerBar.style.width = widthPercentage + "%";
        
        if (timeLeft <= 3) {
            timerBar.classList.add("low-time");
        }
    }

    if (timeLeft <= 0){
        clearInterval(timerInterval);
        if(timerCountdownEl) timerCountdownEl.textContent = "0";
        checkAnswer(null, questions[currentQuestion].correctAnswer);
    }
}

// --- Game Flow ---

// 4.1 เริ่มเกม
document.getElementById("start-game-img-btn").addEventListener("click", () => {
    const inputEl = document.getElementById("username");
    const input = inputEl ? inputEl.value.trim() : "";

    if (!input) {
        return showModal("กรุณากรอกชื่อของคุณเพื่อเริ่มเกม!");
    }
    username = input;
    showSection("loading-screen");

    // พยายามเล่นเพลง (ถ้ายังไม่เล่น)
    if (bgMusic && bgMusic.paused) {
        bgMusic.play().then(() => {
            if(muteBtn) muteBtn.textContent = "🔊";
        }).catch(error => {
            console.error("Autoplay failed on start:", error);
        });
    }

    setTimeout(() => {
        score = 0;
        currentQuestion = 0;
        shuffleArray(questions);

        const scoreEl = document.getElementById("score");
        if(scoreEl) scoreEl.innerText = score;
        
        showSection("game-container");
        loadQuestion();
    }, 1500);
});

// 4.2 โหลดคำถาม
function loadQuestion() {
    if (currentQuestion >= questions.length) {
        endGame();
        return;
    }

    const q = questions[currentQuestion];
    shuffleArray(q.answers);

    const questionEl = document.getElementById("question");
    if(questionEl) questionEl.innerText = q.question;

    timeLeft = TIME_LIMIT;
    if(timerCountdownEl) timerCountdownEl.textContent = timeLeft;

    const timerBar = document.getElementById("timer-bar");
    if (timerBar) {
        timerBar.style.width = "100%";
        timerBar.classList.remove("low-time");
    }

    clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);

    const buttons = document.querySelectorAll(".answer-btn");
    buttons.forEach((btn, i) => {
        btn.classList.remove("correct", "incorrect", "disabled"); 
        
        // ตรวจสอบว่า q.answers[i] มีอยู่จริง
        if (q.answers[i] !== undefined) {
            btn.innerText = q.answers[i];
            btn.onclick = () => checkAnswer(String(q.answers[i]), String(q.correctAnswer));
        }
    });
}

// 4.3 ตรวจคำตอบ
function checkAnswer(selected, correct) {
    clearInterval(timerInterval);

    const buttons = document.querySelectorAll(".answer-btn");

    buttons.forEach(btn => {
        btn.onclick = null;
        btn.classList.add("disabled");

        // เทียบค่าแบบ String เพื่อความแม่นยำ (เช่น 10 vs "10")
        const btnText = String(btn.innerText);
        
        if (btnText === correct) {
            btn.classList.add("correct");
        } else if (btnText === selected) {
            btn.classList.add("incorrect");
        }
    });
  
    if (selected === correct) {
        score++;
    }

    const scoreEl = document.getElementById("score");
    if(scoreEl) scoreEl.innerText = score;

    setTimeout(() => {
        currentQuestion++;
        if (currentQuestion < questions.length) {
            loadQuestion();
        } else {
            endGame();
        }
    }, 1500);
}

// 4.4 จบเกม
function endGame() {
    clearInterval(timerInterval);
    showSection("result-screen");
    
    const finalNameEl = document.getElementById("final-name");
    if(finalNameEl) finalNameEl.innerText = username;
    
    const finalScoreEl = document.getElementById("final-score");
    if(finalScoreEl) finalScoreEl.innerText = score + " / " + questions.length;
    
    saveHighscore(username, score);
    showHighscores();
}

// ----------------------------------------------------------------
// 5. 🏆 ส่วนของ Highscore
// ----------------------------------------------------------------
localStorage.removeItem('highscores');

function saveHighscore(name, score) {
    let highscores= JSON.parse(localStorage.getItem("highscores")) || [];
    const newEntry = {
      name: name,
      score: score,
      date: new Date().toISOString()
    };
  highscores.push(newEntry);

  highscores.sort((a,b) => b.score - a.score);

  highscores = highscores.slice(0, 100);

  localStorage.setItem("highscores", JSON.stringify(highscores));
}

function showHighscores() {
    const list = document.getElementById("highscore-list");
    if (!list) return;

    list.innerHTML = "";
    let highscores = [];
    try {
        highscores = JSON.parse(localStorage.getItem("highscores")) || [];
    } catch (e) {
        console.error("Failed to read highscores:", e);
        return;
    }

    const topScores = highscores.slice(0, 10);

    topScores.forEach((entry, i) => {
        const li = document.createElement("li");
        let rankDisplay; 

        switch (i) {
            case 0:
                rankDisplay = "🥇"; 
                li.classList.add("rank-gold"); 
                break;
            case 1:
                rankDisplay = "🥈"; 
                li.classList.add("rank-silver"); 
                break;
            case 2:
                rankDisplay = "🥉"; 
                li.classList.add("rank-bronze"); 
                break;
            default:
                rankDisplay = `${i + 1}.`;
        }
        
        li.textContent = `${rankDisplay} ${entry.name} — ${entry.score} คะแนน`;
        list.appendChild(li);
    });
}

// ----------------------------------------------------------------
// 6. 🎵 ส่วนควบคุม (เล่นอีกครั้ง / ปิดเสียง)
// ----------------------------------------------------------------

// เล่นอีกครั้ง
document.getElementById("play-again-btn").addEventListener("click", () => {
    const usernameEl = document.getElementById("username");
    if(usernameEl) usernameEl.value = "";
    showSection("name-screen");
});

// ปิด/เปิดเสียง
if (muteBtn) {
    muteBtn.addEventListener("click", () => {
        if (bgMusic.paused) {
            bgMusic.play().then(() => {
                muteBtn.textContent = "🔊";
            }).catch(error => {
                console.error("Autoplay Failed:", error);
            });
        } else {
            bgMusic.pause(); 
            muteBtn.textContent = "🔇";
        }
    });
}