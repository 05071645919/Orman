// WOW tarzı stabil oyun motoru
//--------------------------------------------------

let LEVELS = [
    {
        shape: "T",
        words: ["ELMA", "LAM", "AL", "MAL"]
    },
    {
        shape: "L",
        words: ["TAR", "ART", "AT", "AR"]
    }
];

let level = 0;
let found = [];
let dragging = false;
let selected = [];
let lines = [];

// -------------------------------------------------
// GRID OLUŞTURMA
// -------------------------------------------------
function buildBoard(words, shapeType) {

    const board = document.getElementById("board");
    board.innerHTML = "";

    let size = 5;  
    board.style.gridTemplateColumns = `repeat(${size}, 58px)`;

    // boş grid
    let slots = [];
    for (let i = 0; i < size * size; i++) slots.push(" ");

    // şekil algoritması – T / L / KARE
    if (shapeType === "T") {
        for (let c = 0; c < size; c++) slots[c] = "X";
        for (let r = 0; r < size; r++) slots[r * size + 2] = "X";
    } else if (shapeType === "L") {
        for (let r = 0; r < size; r++) slots[r * size] = "X";
        for (let c = 0; c < size; c++) slots[(size - 1) * size + c] = "X";
    } else {
        for (let i = 0; i < size * size; i++) slots[i] = "X";
    }

    slots.forEach((v, i) => {
        const d = document.createElement("div");
        d.className = "cell";
        if (v === " ") d.style.visibility = "hidden";
        d.dataset.i = i;
        board.appendChild(d);
    });
}

// -------------------------------------------------
// ÇARK OLUŞTURMA
// -------------------------------------------------
function buildWheel(words) {
    const letters = [...new Set(words.join("").split(""))];
    const area = document.getElementById("letter-nodes");
    area.innerHTML = "";
    const radius = 110;

    letters.forEach((ch, i) => {
        const angle = (i / letters.length) * Math.PI * 2;
        const x = 130 + Math.cos(angle) * radius - 29;
        const y = 130 + Math.sin(angle) * radius - 29;

        const el = document.createElement("div");
        el.className = "letter";
        el.innerText = ch;
        el.style.left = x + "px";
        el.style.top = y + "px";
        area.appendChild(el);
    });
}

// -------------------------------------------------
// ÇİZEREK KELİME
// -------------------------------------------------
document.addEventListener("touchstart", () => {
    dragging = true;
    selected = [];
    clearLines();
});

document.addEventListener("touchmove", (e) => {
    if (!dragging) return;
    const t = e.touches[0];

    document.querySelectorAll(".letter").forEach((ltr) => {
        const r = ltr.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;

        if (Math.hypot(t.clientX - cx, t.clientY - cy) < 35) {
            if (!selected.includes(ltr)) {
                if (selected.length > 0) {
                    const prev = selected[selected.length - 1];
                    const pr = prev.getBoundingClientRect();
                    addLine(pr.left + 29, pr.top + 29, cx, cy);
                }
                selected.push(ltr);
            }
        }
    });
});

document.addEventListener("touchend", () => {
    dragging = false;

    let w = selected.map(x => x.innerText).join("");

    if (LEVELS[level].words.includes(w) && !found.includes(w)) {
        found.push(w);
        placeWord(w);
        flash();
        checkFinish();
    }

    selected = [];
    clearLines();
});

// -------------------------------------------------
function addLine(x1, y1, x2, y2) {
    const l = document.createElement("div");
    l.className = "line";

    const len = Math.hypot(x2 - x1, y2 - y1);
    const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;

    l.style.width = len + "px";
    l.style.left = x1 + "px";
    l.style.top = y1 + "px";
    l.style.transform = `rotate(${ang}deg)`;

    document.body.appendChild(l);
    lines.push(l);
}

function clearLines() {
    lines.forEach(l => l.remove());
    lines = [];
}

// -------------------------------------------------
// DOĞRU KELİME TAHTAYA YAZ
// -------------------------------------------------
function placeWord(w) {
    const cells = document.querySelectorAll(".cell");
    let ci = 0;

    LEVELS[level].words.forEach((tw, wi) => {
        if (tw === w) {
            for (let i = 0; i < w.length; i++) {
                let idx = findSlotIndex(wi, i);
                cells[idx].innerText = w[i];
                cells[idx].classList.add("filled");
            }
        }
    });
}

// Sabit, üst üste binmeyi engelleyen stabil algoritma
function findSlotIndex(wordIndex, charIndex) {
    return (wordIndex * 5) + charIndex;
}

// -------------------------------------------------
function flash() {
    const fx = document.createElement("div");
    fx.style.position = "fixed";
    fx.style.inset = "0";
    fx.style.background = "rgba(100,200,255,0.25)";
    fx.style.transition = "0.3s";
    document.body.appendChild(fx);
    setTimeout(() => fx.style.opacity = "0", 10);
    setTimeout(() => fx.remove(), 300);
}

function checkFinish() {
    if (found.length === LEVELS[level].words.length) {
        setTimeout(() => {
            level++;
            if (level >= LEVELS.length) level = 0;
            start();
        }, 800);
    }
}

// -------------------------------------------------
function start() {
    found = [];
    document.getElementById("level-label").innerText = "Bölüm " + (level + 1);
    buildBoard(LEVELS[level].words, LEVELS[level].shape);
    buildWheel(LEVELS[level].words);
}

start();