const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const components = document.getElementById("components");
const componentCount = document.getElementById("component-count");
const speed = document.getElementById("speed");
const speedValue = document.getElementById("speed-value");
const play = document.getElementById("play");
const restart = document.getElementById("restart");
const showOriginal = document.getElementById("show-original");

const points = input_x.map((x, i) => [Number(x), Number(input_y[i])]);
const [mean, ...coefficients] = fourierCoefficients(points);
coefficients.sort((a, b) => b.radius - a.radius);
const minX = Math.min(...points.map(point => point[0]));
const maxX = Math.max(...points.map(point => point[0]));
const minY = Math.min(...points.map(point => point[1]));
const maxY = Math.max(...points.map(point => point[1]));
const centerX = (minX + maxX) / 2;
const centerY = (minY + maxY) / 2;

let selected, approximation;
let phase = 0;
let playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let frameId;
let previousTime;
let width, height, scale;

function tipAt(progress, drawCircles = false) {
    let x = mean.real;
    let y = mean.imaginary;
    for (const vector of selected) {
        const angle = vector.phase + 2 * Math.PI * vector.frequency * progress;
        const dx = vector.radius * Math.cos(angle);
        const dy = vector.radius * Math.sin(angle);
        if (drawCircles && vector.radius * scale >= 1.5) {
            const [px, py] = toCanvas([x, y]);
            const [nextX, nextY] = toCanvas([x + dx, y + dy]);
            ctx.strokeStyle = "#ffce8760";
            ctx.beginPath();
            ctx.arc(px, py, vector.radius * scale, 0, 2 * Math.PI);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(nextX, nextY);
            ctx.stroke();
        }
        x += dx;
        y += dy;
    }
    return [x, y];
}

function toCanvas([x, y]) {
    return [width / 2 + (x - centerX) * scale, height / 2 + (y - centerY) * scale];
}

function drawLine(samples, color, weight, limit = samples.length - 1, end) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(...toCanvas(samples[0]));
    for (let index = 1; index <= limit; index++) ctx.lineTo(...toCanvas(samples[index]));
    if (end) ctx.lineTo(...toCanvas(end));
    ctx.stroke();
}

function draw() {
    ctx.clearRect(0, 0, width, height);
    if (showOriginal.checked) drawLine(points, "#788cae80", 1.25, points.length - 1, points[0]);

    ctx.lineWidth = 1;
    const tip = tipAt(phase, true);
    drawLine(approximation, "#82ead7", 2.4, Math.floor(phase * points.length), tip);
    ctx.fillStyle = "#82ead7";
    ctx.beginPath();
    ctx.arc(...toCanvas(tip), 3.5, 0, 2 * Math.PI);
    ctx.fill();
}

function selectComponents() {
    const count = Number(components.value);
    selected = coefficients.slice(0, count);
    approximation = Array.from({ length: points.length + 1 }, (_, index) => tipAt(index / points.length));
    componentCount.value = `${count} / ${coefficients.length}`;
    draw();
}

function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    scale = Math.min(width / (maxX - minX), height / (maxY - minY)) * 0.72;
    draw();
}

function frame(time) {
    if (previousTime !== undefined) {
        phase = (phase + Math.min(time - previousTime, 80) * Number(speed.value) / 10000) % 1;
    }
    previousTime = time;
    draw();
    frameId = requestAnimationFrame(frame);
}

function setPlaying(value) {
    playing = value;
    play.textContent = playing ? "Pause" : "Play";
    cancelAnimationFrame(frameId);
    previousTime = undefined;
    if (playing) frameId = requestAnimationFrame(frame);
}

components.max = coefficients.length;
document.getElementById("sample-count").textContent = points.length;
selected = coefficients.slice(0, Number(components.value));
approximation = Array.from({ length: points.length + 1 }, (_, index) => tipAt(index / points.length));
new ResizeObserver(resize).observe(canvas);
components.addEventListener("input", selectComponents);
speed.addEventListener("input", () => { speedValue.value = `${speed.value}×`; });
showOriginal.addEventListener("change", draw);
play.addEventListener("click", () => setPlaying(!playing));
restart.addEventListener("click", () => {
    phase = 0;
    previousTime = undefined;
    draw();
});
resize();
selectComponents();
setPlaying(playing);
