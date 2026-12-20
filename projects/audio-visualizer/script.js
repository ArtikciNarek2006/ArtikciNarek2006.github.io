const map = (n, iMin, iMax, oMin, oMax) => (n - iMin) * (oMax - oMin) / (iMax - iMin) + oMin;
const canvas = document.getElementById("canvas"), ctx = canvas.getContext("2d");
const fpsOut = document.getElementById("fps");
const setup = document.getElementById("setup");
const form = document.getElementById("settings-form");
const statusMessage = document.getElementById("setup-status");
const startButton = document.getElementById("start-button");
const cancelButton = document.getElementById("cancel-button");
const audioInput = document.getElementById("audio-input");
const customLayout = document.getElementById("custom-layout");
const hints = document.getElementById("hints");
const tools = document.getElementById("tools");

const fields = {
    spectrum: [
        ["canvasWidth", "Canvas width", 0.2, 1, 0.05],
        ["canvasHeight", "Canvas height", 0.2, 1, 0.05],
        ["barMin", "Minimum bar height", 0, 1, 0.01],
        ["barMax", "Maximum bar height", 0, 1, 0.01],
        ["linePosition", "Line position", 0, 1, 0.01],
        ["lineWidth", "Line thickness", 0.001, 0.05, 0.001],
        ["bars", "Spectrum bars"], ["line", "Spectrum line"],
        ["fps", "FPS counter"], ["colorShortcuts", "Color keyboard shortcuts"]
    ],
    background: [
        ["backgroundReactive", "Audio-reactive background"],
        ["backgroundHue", "Hue", 0, 360, 1],
        ["backgroundSaturationMin", "Minimum saturation", 0, 100, 1],
        ["backgroundSaturationMax", "Maximum saturation", 0, 100, 1],
        ["backgroundLightness", "Maximum lightness", 0, 100, 1],
        ["backgroundAlpha", "Fade per frame", 0, 1, 0.01],
        ["reactionStart", "Response band start", 0, 1, 0.01],
        ["reactionEnd", "Response band end", 0, 1, 0.01],
        ["reactionMultiplier", "Response divisor", 0.01, 5, 0.01]
    ],
    trail: [
        ["hideIdleTrail", "Hide trail when still"],
        ["reactiveTrailRadius", "Audio-reactive trail radius"],
        ["tintLineFromTrail", "Use trail color for line"],
        ["trailSaturation", "Saturation", 0, 100, 1],
        ["trailLightnessMin", "Minimum lightness", 0, 100, 1],
        ["trailLightnessMax", "Maximum lightness", 0, 100, 1],
        ["trailRadiusMin", "Minimum radius", 0.001, 0.15, 0.001],
        ["trailRadiusMax", "Maximum radius", 0.001, 0.15, 0.001],
        ["trailHueStep", "Hue change per frame", 0, 360, 1]
    ]
};

let animationId, hintTimer, audioContext, audioStream, analyser;
let starting = false, selectedDevice = "";
let dataArray, dataArrayLength = 0;
const audioMaxVal = 255;
let viz_count_x = 1, viz_count_y = 1;
let bar_width, viz_w, viz_h, bar_height_exp, bar_height_delta, line_y_delta, viz_line_width;
let mouse, last_mouse, ghost_r, ghost_r_map;
let fpsStart, framesCount;

function buildSettingsFields() {
    for (const [group, definitions] of Object.entries(fields)) {
        const container = document.getElementById(`${group}-fields`);
        for (const [name, title, min, max, step] of definitions) {
            const label = document.createElement("label");
            const input = document.createElement("input");
            input.name = name;
            if (typeof defaults[name] === "boolean") {
                label.className = "check";
                input.type = "checkbox";
                input.checked = defaults[name];
                label.append(input, title);
            } else {
                input.type = "number";
                input.min = min;
                input.max = max;
                input.step = step;
                input.value = defaults[name];
                input.required = true;
                label.append(title, input);
            }
            container.append(label);
        }
    }
    form.elements.shape.value = JSON.stringify(defaults.shape);
}

function parseShape(source) {
    let grid;
    try { grid = JSON.parse(source); } catch { throw new Error("Enter a valid JSON shape grid."); }
    if (!Array.isArray(grid) || grid.length < 1 || grid.length > 4 ||
        !Array.isArray(grid[0]) || grid[0].length < 1 || grid[0].length > 4 ||
        grid.some(row => !Array.isArray(row) || row.length !== grid[0].length ||
            row.some(pair => !Array.isArray(pair) || pair.length !== 2 ||
                pair.some(direction => direction !== -1 && direction !== 1)))) {
        throw new Error("Use a rectangular shape of up to 4 × 4 panels, with [1, -1] style pairs.");
    }
    return grid;
}

function readSettings() {
    const values = form.elements;
    const next = {
        ...defaults,
        fftSize: Number(values.fftSize.value),
        layout: values.layout.value,
        colorMode: Number(values.colorMode.value),
        mouseTrail: values.mouseTrail.checked
    };
    next.shape = next.layout === "custom" ? parseShape(values.shape.value) : layouts[next.layout];
    for (const definitions of Object.values(fields)) {
        for (const [name] of definitions) {
            const input = values[name];
            next[name] = input.type === "checkbox" ? input.checked : input.valueAsNumber;
        }
    }

    for (const [lower, upper, label] of [
        ["barMin", "barMax", "bar heights"],
        ["backgroundSaturationMin", "backgroundSaturationMax", "background saturation"],
        ["trailLightnessMin", "trailLightnessMax", "trail lightness"],
        ["trailRadiusMin", "trailRadiusMax", "trail radius"]
    ]) {
        if (next[lower] > next[upper]) throw new Error(`Check the minimum and maximum ${label}.`);
    }
    if (next.reactionStart >= next.reactionEnd) throw new Error("Set the response band end above its start.");
    return next;
}

function setError(message) {
    statusMessage.textContent = message;
    statusMessage.hidden = !message;
}

async function refreshInputs() {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    const selection = audioInput.value;
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        audioInput.replaceChildren(new Option("System default", ""));
        devices.filter(device => device.kind === "audioinput" && device.deviceId && device.deviceId !== "default")
            .forEach((device, i) => audioInput.add(new Option(device.label || `Audio input ${i + 1}`, device.deviceId)));
        if ([...audioInput.options].some(option => option.value === selection)) audioInput.value = selection;
    } catch {
        // The default input can still be selected when enumeration is unavailable.
    }
}

function showSetup() {
    clearTimeout(hintTimer);
    hints.hidden = true;
    setup.hidden = false;
    cancelButton.hidden = !audioStream;
    refreshInputs();
}

function showHints() {
    clearTimeout(hintTimer);
    hints.hidden = false;
    hintTimer = setTimeout(() => { hints.hidden = true; }, 6500);
}

function setFps(visible) {
    settings.fps = visible;
    fpsOut.hidden = !visible;
    form.elements.fps.checked = visible;
    fpsOut.value = "0";
    fpsStart = performance.now();
    framesCount = 0;
}

function stopCapture() {
    cancelAnimationFrame(animationId);
    audioStream?.getTracks().forEach(track => track.stop());
    audioContext?.close().catch(() => {});
    audioStream = undefined;
    audioContext = undefined;
}

async function startCapture() {
    if (starting) return;
    starting = true;
    startButton.disabled = true;
    setError("");
    stopCapture();

    try {
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("Open the visualizer over HTTPS or localhost to access audio input.");
        }
        audioContext = new AudioContext();
        await audioContext.resume();
        audioStream = await navigator.mediaDevices.getUserMedia({
            video: false,
            audio: selectedDevice ? { deviceId: { exact: selectedDevice } } : true
        });
        analyser = audioContext.createAnalyser();
        analyser.fftSize = settings.fftSize;
        audioContext.createMediaStreamSource(audioStream).connect(analyser);
        dataArray = new Uint8Array(analyser.frequencyBinCount);
        dataArrayLength = dataArray.length;
        mouse = last_mouse = undefined;
        resize();
        init_draw();
        setFps(settings.fps);
        setup.hidden = true;
        tools.hidden = false;
        showHints();
        animationId = requestAnimationFrame(renderFrame);
    } catch (error) {
        stopCapture();
        tools.hidden = true;
        fpsOut.hidden = true;
        showSetup();
        setError(error.name === "NotAllowedError" ? "Audio access was denied. Allow microphone access and try again." : error.message);
    } finally {
        starting = false;
        startButton.disabled = false;
    }
}

function renderFrame(now) {
    analyser.getByteFrequencyData(dataArray);
    clearBackground();
    draw();

    if (settings.fps) {
        framesCount++;
        const elapsed = now - fpsStart;
        if (elapsed >= 1000) {
            fpsOut.value = Math.round(framesCount * 1000 / elapsed);
            fpsStart = now;
            framesCount = 0;
        }
    }
    animationId = requestAnimationFrame(renderFrame);
}

function resize() {
    canvas.width = Math.round(window.innerWidth * settings.canvasWidth);
    canvas.height = Math.round(window.innerHeight * settings.canvasHeight);
    viz_count_x = settings.shape[0].length;
    viz_count_y = settings.shape.length;
    viz_w = canvas.width / viz_count_x;
    viz_h = canvas.height / viz_count_y;
    bar_width = dataArrayLength ? viz_w / dataArrayLength : 0;
    bar_height_exp = (settings.barMax - settings.barMin) * viz_h;
    line_y_delta = viz_h * (settings.linePosition - settings.barMax);
    viz_line_width = Math.max(viz_h * settings.lineWidth, 1);
    bar_height_delta = settings.barMin * viz_h;
    const minSize = Math.min(canvas.width, canvas.height);
    ghost_r = minSize * settings.trailRadiusMin;
    ghost_r_map = create_map(0, 1, ghost_r, minSize * settings.trailRadiusMax);
}

form.addEventListener("submit", event => {
    event.preventDefault();
    if (starting) return;
    try {
        settings = readSettings();
        selectedDevice = audioInput.value;
        startCapture();
    } catch (error) {
        setError(error.message);
    }
});
form.elements.layout.addEventListener("change", event => {
    customLayout.hidden = event.target.value !== "custom";
});
cancelButton.addEventListener("click", () => {
    if (audioStream) setup.hidden = true;
});
document.getElementById("settings-button").addEventListener("click", showSetup);
document.getElementById("help-button").addEventListener("click", showHints);

canvas.addEventListener("pointermove", event => {
    if (!settings.mouseTrail) return;
    const rect = canvas.getBoundingClientRect();
    mouse = {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    };
    if (!last_mouse) last_mouse = mouse;
});
canvas.addEventListener("pointerleave", () => { mouse = last_mouse = undefined; });
window.addEventListener("resize", resize);
window.addEventListener("keyup", event => {
    if (!setup.hidden || starting || event.ctrlKey || event.metaKey || event.altKey) return;
    const colorKey = /^(?:Digit|Numpad)([1-6])$/.exec(event.code);
    if (colorKey && settings.colorShortcuts) {
        settings.colorMode = Number(colorKey[1]);
        form.elements.colorMode.value = settings.colorMode;
        init_draw();
    } else if (event.code === "KeyF") {
        setFps(!settings.fps);
    } else if (event.code === "KeyR") {
        startCapture();
    } else if (event.key === "?" || event.code === "KeyH") {
        showHints();
    } else if (["NumpadSubtract", "Minus", "NumpadAdd", "Equal"].includes(event.code)) {
        const delta = ["NumpadSubtract", "Minus"].includes(event.code) ? -0.05 : 0.05;
        const scale = value => Math.round(Math.min(1, Math.max(0.2, value + delta)) * 100) / 100;
        settings.canvasWidth = scale(settings.canvasWidth);
        settings.canvasHeight = scale(settings.canvasHeight);
        form.elements.canvasWidth.value = settings.canvasWidth;
        form.elements.canvasHeight.value = settings.canvasHeight;
        resize();
    }
});

buildSettingsFields();
resize();
refreshInputs();
