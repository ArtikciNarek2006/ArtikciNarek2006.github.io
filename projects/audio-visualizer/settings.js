const FFT_SIZE = 2 ** 10,
    shape = [
        [[-1, -1], [1, -1]],
        [[-1, 1], [1, 1]]
    ],
    val = {
        canvas_x: 1,
        canvas_y: 1,
        bar_min_h: 0.02,
        bar_max_h: 0.8,
		line_y: 0.95
    };

const bg_color_h = 230, bg_color_s_min = 30, bg_color_s_max = 40, bg_color_l_max = 15, bg_color_a = 0.15,
    bg_react_range = [0, 0.2],
    bg_react_mul = 0.7;

const ghost_s = 80, ghost_l_min = 30, ghost_l_max = 65,
    ghost_r_min = 0.015, ghost_r_max = 0.04, ghost_h_step = 3;
	
const viz_line_width_exp = 0.001, line_color_same_as_ghost = false;

const enable_bar_viz = true,
	enable_line_viz = true,
    enable_bg_react = true,
    enable_mouse_ghost = false,
    auto_hide_ghost = false,
    enable_ghost_r_react = false,
    enable_viz_color_method_change_keys = true;

const viz_color_keys_and_methods = [
    [["Digit1", "Numpad1"], 1],
    [["Digit2", "Numpad2"], 2],
    [["Digit3", "Numpad3"], 3],
    [["Digit4", "Numpad4"], 4],
    [["Digit5", "Numpad5"], 5],
    [["Digit6", "Numpad6"], 6]
];

const keymap = [
    [["KeyF"], () => { toggle_fps(); }],
    [["KeyR"], () => { init(); }],
    [["NumpadSubtract", "Minus"], () => { val.canvas_x -= 0.05; val.canvas_y -= 0.05; resize(); }],
    [["NumpadAdd", "Equal"], () => { val.canvas_x += 0.05; val.canvas_y += 0.05; resize(); }],
];


//----------------------------------------------------------------
var show_fps = true;
var viz_color_method = 5;
// mode 3, 4, 5, 6 is best with fft 2 ** 9 and shape x width of 2
