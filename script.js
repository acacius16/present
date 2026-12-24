// ✏️ EDIT THESE
const TITLE = "Dear Ms. Dahlia,";
const MESSAGE = "Good Day Maem Dahlia!! I just want to say lang na I appreciate you, even though we're still in the process of getting to know each other HAHAHAH charot. Thank you for the time, conversations kadiyot bisan busy kaayo ka, and little update nga imong e send. I'm happy nga nakaila tika, and I hope we continue talking pa HAHAH kidding. Nalipay ko nga nakaila ko nimo, and I genuinely appreciate your presence. Merry Christmas and advance Happy New Year to you and your family! I hope this season brings you happiness, peace, and countless blessings. Amping kanunay, also hope magkita nata I don't know lang asa HAHAH, and I hope life treats you kindly. May you receive all the good things you deserve. I'm looking forward to getting to know you more HAHAHAH.Thank You!";
const GREETING = "Thank you, Dahlia 💙";
const GREETING2 = "Merry Christmas & Happy New Year 🎄";

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- sound: gentle music-box (made in the browser, no audio file) ----------
let audio, master, muted = false;
function tone(freq, when = 0, length = .2, type = "sine", volume = .15) {
    if (!audio) return;
    const t = audio.currentTime + when, o = audio.createOscillator(), g = audio.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + .01);
    g.gain.exponentialRampToValueAtTime(.0001, t + length);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + length);
}
const bell = (f, when, vol = .12, len = 1.4) => { tone(f, when, len, "sine", vol); tone(f * 2, when, len * .4, "triangle", vol * .3); };

// C G Am Em F C F G, each chord: [root, third, fifth, octave] + one long melody note on top
const CHORDS = [[262, 330, 392, 523], [196, 247, 294, 392], [220, 262, 330, 440], [165, 196, 247, 330],
[175, 220, 262, 349], [262, 330, 392, 523], [175, 220, 262, 349], [196, 247, 294, 392]];
const MELODY = [659, 587, 523, 494, 440, 392, 440, 494];
const SHAPE = [0, 1, 2, 3, 2, 1, 2, 1];
function loop() {
    if (document.hidden) return;
    const step = .4;
    CHORDS.forEach((c, i) => {
        const t0 = i * 8 * step;
        tone(c[0] / 2, t0, 3.2, "sine", .09);
        bell(MELODY[i], t0, .1, 2.6);
        SHAPE.forEach((k, j) => bell(c[k], t0 + j * step, .055, 1));
    });
}
function playMusic() { loop(); setInterval(loop, 25600); }
document.addEventListener("visibilitychange", () => audio && (document.hidden ? audio.suspend() : audio.resume()));
$("sound").onclick = e => {
    e.stopPropagation();
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 1;
    $("sound").textContent = muted ? "🔇" : "🔊";
    $("sound").setAttribute("aria-label", muted ? "Turn music on" : "Turn music off");
};

// ---------- dahlias inside the globe ----------
const petal = "M0 3C-10-8-11-28 0-44C11-28 10-8 0 3Z";
const colors = [["#1d4ed8", "#8ab6ff"], ["#4aa3e8", "#e6f6ff"], ["#1e3a8a", "#5b86e0"]];
const dahlia = ([d, l]) => [[14, 1.1], [12, .88], [10, .66], [8, .44], [6, .26]].map(([n, s], k) =>
    Array.from({ length: n }, (_, i) =>
        `<path d="${petal}" transform="rotate(${i * 360 / n + k * 13}) scale(${s})" fill="${k % 2 ? l : d}" stroke="#fff" stroke-width="1"/>`).join("")).join("") +
    `<circle r="4" fill="#fff"/>`;
// a round dome of 48 blooms, spaced in a spiral, back ones drawn first
const spots = Array.from({ length: 48 }, (_, i) => {
    const r = Math.sqrt((i + .5) / 48), a = i * 2.4;
    return [200 + Math.cos(a) * r * 150, 170 + Math.sin(a) * r * 122, rand(.82, .98), i % 3];
}).sort((a, b) => a[1] - b[1]);
const leaves = Array.from({ length: 16 }, (_, i) => {
    const a = i * Math.PI / 8;
    return `<path transform="translate(${200 + Math.cos(a) * 155} ${170 + Math.sin(a) * 128}) rotate(${i * 22.5 + 90}) scale(1.3)" d="M0 22C-22 0-16-26 0-40C16-26 22 0 0 22Z" fill="#3f9a92"/>`;
}).join("");
$("garden").innerHTML =
    `<path d="M20 165Q200 -20 380 165L245 470H155Z" fill="#9ccbf7"/>` + leaves +
    spots.map(([x, y, s, c]) => `<g transform="translate(${x} ${y})"><g class="flower" data-s="${s}">${dahlia(colors[c])}</g></g>`).join("") +
    // wrapping paper and ribbon in front
    `<path d="M28 205L235 345L180 485Z" fill="#e6f3ff"/><path d="M372 205L165 345L220 485Z" fill="#cfe6ff"/>
     <path d="M135 345Q200 385 265 345L225 470H175Z" fill="#3563c9"/>
     <path d="M192 410L160 494L184 482L196 500L204 415ZM208 410L240 494L216 482L204 500L196 415Z" fill="#1d4ed8"/>
     <path d="M200 408C140 362 122 440 196 416ZM200 408C260 362 278 440 204 416Z" fill="#4f86f7"/>
     <circle cx="200" cy="411" r="12" fill="#1d4ed8"/>`;
const flowers = [...document.querySelectorAll(".flower")];
const grow = n => flowers.forEach(f => f.style.transform = `scale(${f.dataset.s * [.25, .5, .75, 1][n]})`);
grow(0);

// ---------- snow ----------
const cv = $("snow"), ctx = cv.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const flakes = Array.from({ length: 110 }, () => ({ x: rand(0, 400), y: rand(0, 500), r: rand(1, 3), vx: 0, vy: 0 }));
function snow() {
    ctx.clearRect(0, 0, 400, 500);
    ctx.fillStyle = "#fff";
    for (const f of flakes) {
        f.vx *= .97;
        f.vy *= .97;
        f.x = (f.x + f.vx + Math.sin(f.y / 25) * .3 + 400) % 400;
        f.y = (f.y + f.vy + f.r * .28 + 500) % 500;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 7);
        ctx.fill();
    }
    if (!calm) requestAnimationFrame(snow);
}
snow();

// ---------- shake, then read ----------
let shakes = 0;
$("globe").onclick = () => {
    if (!audio) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
            audio = new AC();
            master = audio.createGain();
            master.gain.value = muted ? 0 : 1;
            master.connect(audio.destination);
            audio.resume();
            playMusic();
        }
    }
    const g = $("globe");
    g.classList.remove("shake");
    void g.offsetWidth; // restart the animation
    g.classList.add("shake");
    flakes.forEach(f => { f.vx = rand(-7, 7); f.vy = rand(-9, 4); });
    shakes = Math.min(shakes + 1, 3);
    grow(shakes);
    bell([784, 988, 1319][shakes - 1], 0, .12);
    $("hint").textContent = ["Again! Something is growing", "One more tap", "They bloomed for you, Dahlia"][shakes - 1];
    if (shakes === 3) $("read").hidden = false;
};

let run = 0;
async function type(el, text, speed, id) {
    for (let i = 1; i <= text.length && id === run; i++) {
        el.textContent = text.slice(0, i);
        await wait(speed);
    }
}
$("read").onclick = async () => {
    const id = ++run;
    ["message", "wish1", "wish2"].forEach(k => $(k).textContent = "");
    $("title").textContent = TITLE;
    $("letter").hidden = false;
    await type($("message"), MESSAGE, 35, id);
    await type($("wish1"), GREETING, 60, id);
    await type($("wish2"), GREETING2, 45, id);
};
$("message").onclick = () => { run++; $("message").textContent = MESSAGE; $("wish1").textContent = GREETING; $("wish2").textContent = GREETING2; };
$("close").onclick = () => { run++; $("letter").hidden = true; };