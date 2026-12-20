var map = (n, iMin, iMax, oMin, oMax) => ((n - iMin) * (oMax - oMin) / (iMax - iMin) + oMin);
// TODO: Lively
// TODO: line viz

// Getting DOM elements
const canvas = document.getElementById("canvas"), ctx = canvas.getContext("2d");
const fps_out = document.getElementById("fps");

var animation_id, is_Lively;
var analyser, dataArray, dataArrayLength = 0, audioMaxVal = 1;

var viz_count_x = shape[0].length, viz_count_y = shape.length;
var bar_width = 1, viz_w = 1, viz_h = 1, canvas_size_min = 1,
    bar_height = 0, bar_height_exp = 1, bar_height_delta = 0, 
	line_y_delta = 0, viz_line_width = 1;
var mouse = {x: 0, y: 0}, last_mouse = {x: 0, y: 0}, ghost_r = ghost_r_min, ghost_r_map;
// for "fps"
var last_frame_time = 0, frames_count = 0, curr_time;

function log_fps() {
    curr_time = Date.now();
    if ((curr_time - last_frame_time) >= 1000) {
        last_frame_time = curr_time;
        fps_out.innerText = frames_count;
        frames_count = 0;
    } else {
        frames_count += 1;
    }
}

function toggle_fps() {
    show_fps = !show_fps;
    console.log("Show FPS:", show_fps);
    fps_out.style.display = show_fps ? "block" : "none";
    last_frame_time = Date.now();
    frames_count = 0;
    fps_out.innerText = 0;
}

function change_color_mode(mode) {
    console.log("Color mode changed:", mode);
    viz_color_method = mode;
    init_draw();
}

function renderFrame() {
    animation_id = window.requestAnimationFrame(renderFrame);
    try {
        update_dataArray();
        claer_bg();
        if (show_fps) { log_fps(); }
        draw();
    } catch (error) {
        console.error(error);
        window.alert(error);
        window.cancelAnimationFrame(animation_id);
    }
}

function start_capture() {
	navigator.mediaDevices.getUserMedia({ video: false, audio: true }).then( (stream) =>{
	    is_Lively = false;
        audioMaxVal = 255;
        console.log("Stream captured.");

        var audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = FFT_SIZE;
        var source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);

        dataArray = new Uint8Array(analyser.frequencyBinCount);
        dataArrayLength = analyser.frequencyBinCount;
        analyser.getByteFrequencyData(dataArray);

        resize();
        start_draw();
	}).catch(console.error);
	/*
    navigator.mediaDevices.getUserMedia({ video: false, audio: true }, (stream) => {
        is_Lively = false;
        audioMaxVal = 255;
        console.log("Stream captured.");

        var audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = FFT_SIZE;
        var source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);

        dataArray = new Uint8Array(analyser.frequencyBinCount);
        dataArrayLength = analyser.frequencyBinCount;
        analyser.getByteFrequencyData(dataArray);

        resize();
        start_draw();
    }, console.error);*/
}

function update_dataArray() {
    if (is_Lively) {
        return;
    } else if (dataArray) {
        analyser.getByteFrequencyData(dataArray);
    }
}

function start_draw() {
    init_draw();
    animation_id = window.requestAnimationFrame(renderFrame);
}

function init() {
    window.cancelAnimationFrame(animation_id);
    if(enable_mouse_ghost){
        canvas.onmousemove = (e) => {mouse = {x: e.offsetX, y: e.offsetY}};
    }
    start_capture();
    resize();
    show_fps = true;
    toggle_fps();
    if (is_Lively) {
        start_draw();
    }
}

function resize() {
    canvas.width = window.innerWidth * val.canvas_x;
    canvas.height = window.innerHeight * val.canvas_y;
    canvas_size_min = Math.min(canvas.width, canvas.height);
    viz_w = canvas.width / viz_count_x;
    viz_h = canvas.height / viz_count_y;
    bar_width = viz_w / dataArrayLength;
    bar_height_exp = (val.bar_max_h - val.bar_min_h) * viz_h;
	line_y_delta = viz_h * (val.line_y - val.bar_max_h);
	viz_line_width = Math.max(viz_h * viz_line_width_exp, 1);
    bar_height_delta = val.bar_min_h * viz_h;

    ghost_r = canvas_size_min * ghost_r_min;
    ghost_r_map = create_map(0, 1, canvas_size_min * ghost_r_min, canvas_size_min * ghost_r_max);
}

window.onload = init;
window.onresize = resize;

// assigning keymap

function cheek_color_mode_keys(e) {
    var i, max_i = viz_color_keys_and_methods.length, j, max_j;
    for (i = 0; i < max_i; i += 1) {
        max_j = viz_color_keys_and_methods[i][0].length;
        for (j = 0; j < max_j; j += 1) {
            if (e.code == viz_color_keys_and_methods[i][0][j]) {
                change_color_mode(viz_color_keys_and_methods[i][1]);
                break;
            }
        }
    }
}

window.onkeyup = (e) => {
    if (e.ctrlKey) {
        return;
    }
    var i, max_i = keymap.length, j, max_j, key_matched = false;
    for (i = 0; i < max_i; i += 1) {
        max_j = keymap[i][0].length;
        for (j = 0; j < max_j; j += 1) {
            if (e.code == keymap[i][0][j]) {
                (keymap[i][1])();
                key_matched = true;
                break;
            }
        }
        if (key_matched) {
            break;
        }
    }
    if (key_matched) {
        return;
    }

    cheek_color_mode_keys(e);
}
