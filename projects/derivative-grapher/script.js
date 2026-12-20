var canv_1 = document.getElementById("canv_1"), ctx_1 = canv_1.getContext("2d"), plot_1, plot_1_controller;
var canv_2 = document.getElementById("canv_2"), ctx_2 = canv_2.getContext("2d"), plot_2, plot_2_controller;
const canvas_h_exp = 60;
var graph_colors_list = ["#faa", "#afa", "#aaf", "#ffa", "#faf", "#aff"];

function resize_canvases(vw, vh, vmin, vmax) {
    canv_1.width = 48 * vw - 5 * vmin - 1 * vw;
    canv_1.height = canvas_h_exp * vh;

    canv_2.width = 48 * vw - 5 * vmin - 1 * vw;
    canv_2.height = canvas_h_exp * vh;
}

function init_canvas_1_plot() {
    plot_1 = new Plot(ctx_1);

    plot_1_controller = new PlotMouseController(plot_1, 1);

    plot_1.redraw();
    document.getElementById("derivative_inp_x").onmousemove();
}

function graph_canvas_1_input() {
    var formula_in = document.getElementById("in_1");
    var step_x = document.getElementById("step_x_1");
    var limit_x = document.getElementById("limit_x_1");
    var math_input = new MathFunc(formula_in.value, { limit_x: eval(`[${limit_x.value}]`) });
    plot_1.functions[0] = [math_input, +step_x.value, graph_colors_list[2]];
    plot_1.redraw();
}


function init_canvas_2_plot() {
    plot_2 = new Plot(ctx_2);

    plot_2_controller = new PlotMouseController(plot_2);

    plot_2.redraw();
}

document.getElementById("derivative_inp_x").onmousemove = (e) => {
    document.getElementById("derivative_inp_x").min = plot_1.view_center_x - plot_1.canvas_w / plot_1.zoom_x / 2;
    document.getElementById("derivative_inp_x").max = plot_1.view_center_x + plot_1.canvas_w / plot_1.zoom_x / 2;
};

document.getElementById("derivative_inp_x").oninput = (e) => {
    var deriv_in_x = +document.getElementById("derivative_inp_x").value;
    var formula_2 = `(${plot_2.functions[0][0].get_y(deriv_in_x)}) * (x - ${deriv_in_x}) + ${plot_1.functions[0][0].get_y(deriv_in_x)}`;
    var math_input2 = new MathFunc(formula_2, { x_name: "x" }); // shoshapoxi funkcian

    plot_1.functions[1][0] = math_input2;
    plot_1.redraw();
}

function graph_canvas_2_input() {
    var formula_in = document.getElementById("in_2").value;
    var step_x = +document.getElementById("step_x_2").value;
    var limit_x = document.getElementById("limit_x_2").value;
    var math_input = new MathFunc(formula_in, { limit_x: eval(`[${limit_x}]`) });

    plot_2.functions[0] = [math_input, +step_x, graph_colors_list[5]];
    plot_2.redraw();
    
    var deriv_in_x = +document.getElementById("derivative_inp_x").value;
    var formula_2 = `(${plot_2.functions[0][0].get_y(deriv_in_x)}) * x + 0`;
    var math_input2 = new MathFunc(formula_2, { x_name: "x" }); // shoshapoxi funkcian
    
    plot_1.functions[1] = [math_input2, step_x, graph_colors_list[0]];

    plot_1.redraw();
}


window.onresize = () => {
    let vw = window.innerWidth / 100, vh = window.innerHeight / 100,
        vmin = Math.min(vw, vh), vmax = Math.max(vw, vh);

    resize_canvases(vw, vh, vmin, vmax);

    plot_1.redraw();
    plot_2.redraw();
};

window.onload = () => {
    let vw = window.innerWidth / 100, vh = window.innerHeight / 100,
        vmin = Math.min(vw, vh), vmax = Math.max(vw, vh);

    resize_canvases(vw, vh, vmin, vmax);

    init_canvas_1_plot();
    init_canvas_2_plot();

    window.onresize();
};
