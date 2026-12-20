class Plot {
    constructor(ctx) {
        this.ctx = ctx;

        this.zoom_x = 2;
        this.zoom_y = -2;
        this.limit_zoom = [0.5, 20];
        this.grid_w = 10;
        this.grid_h = 10;
        this.translate_x = this.canvas_w / 2;
        this.translate_y = this.canvas_h / 2;

        this.grid_color = "#8882";
        this.grid_line_width = 1;

        this.graph_color = "#faa";
        this.graph_line_width = 2;

        this.text_color = "white";

        this.view_center_x = 0;
        this.view_center_y = 0;

        this.functions = [];
    }

    get canvas_w() { return this.ctx.canvas.width; }
    get canvas_h() { return this.ctx.canvas.height; }
    get zoom_xy() { return [Math.abs(this.zoom_x), Math.abs(this.zoom_y)]; }

    // utils for drawing

    clear() {
        this.ctx.save()
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.clearRect(0, 0, this.canvas_w, this.canvas_w);
        this.ctx.restore();
    }

    line(x1, y1, x2, y2, color = "red") {
        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.strokeStyle = color;
        this.ctx.stroke();
    }

    dot(x, y, color = "red", r = 5) {
        this.ctx.save();
        this.ctx.setTransform(1, 0, 0, 1, this.translate_x, this.translate_y);

        this.ctx.beginPath()
        this.ctx.arc(x * this.zoom_x, y * this.zoom_y, r, 0, TWO_PI);
        this.ctx.fillStyle = color;
        this.ctx.fill();

        this.ctx.restore();
    }

    // functions for drawing

    grid() {
        var cwh = this.canvas_w / Math.abs(this.zoom_x) / 2; // Canvas Width Half
        var chh = this.canvas_h / Math.abs(this.zoom_y) / 2; // Canvas Height Half
        var max_x = this.view_center_x + cwh, min_x = this.view_center_x - cwh;
        var max_y = this.view_center_y + chh, min_y = this.view_center_y - chh;

        this.ctx.lineWidth = this.grid_line_width / Math.min(Math.abs(this.zoom_x, Math.abs(this.zoom_y)));
        for (var x = Math.floor(min_x / this.grid_w) * this.grid_w; x <= max_x; x += this.grid_w) {
            this.line(x, max_y, x, min_y, this.grid_color);
        }
        for (var y = Math.floor(min_y / this.grid_h) * this.grid_h; y <= max_y; y += this.grid_h) {
            this.line(min_x, y, max_x, y, this.grid_color);
        }
    }

    graph_func(math_func, step_x, color=this.graph_color) {
        var cwh = this.canvas_w / Math.abs(this.zoom_x) / 2; // Canvas Width Half
        // var chh = this.canvas_h / Math.abs(this.zoom_y) / 2; // Canvas Height Half
        var max_x = this.view_center_x + cwh, min_x = this.view_center_x - cwh;
        // var max_y = this.view_center_y + chh, min_y = this.view_center_y - chh;

        this.ctx.beginPath();
        this.ctx.moveTo(min_x, math_func.get_y(min_x));
        for (var x = min_x, y = 0; x < max_x; x += step_x) {
            y = math_func.get_y(x);
            if (y == undefined) { continue; }
            this.ctx.lineTo(x, y);
        }
        this.ctx.lineWidth = this.graph_line_width / Math.min(Math.abs(this.zoom_x, Math.abs(this.zoom_y)));
        this.ctx.strokeStyle = color;
        this.ctx.stroke();
    }
    
    draw_text_data(mx, my){
        this.ctx.save();
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);

        this.ctx.beginPath();
        this.ctx.fillStyle = "#0008";
        this.ctx.roundRect(this.canvas_w - 250, this.canvas_h - 30, 300, 50, [Math.min(window.innerWidth, window.innerHeight) * 0.01, 0, 0, 0]);
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.font = "1.25vmin Arial";
        this.ctx.fillStyle = this.text_color;
        this.ctx.fillText(`M(${Math.round(mx * 100) / 100}, ${Math.round(my * 100) / 100})`, this.canvas_w - 120, this.canvas_h - 10);
        this.ctx.fillText(`Zoom(${Math.abs(this.zoom_x)}, ${Math.abs(this.zoom_y)})`, this.canvas_w - 240, this.canvas_h - 10);


        this.ctx.restore();
    }

    // operations

    set_view_center(new_x, new_y) {
        this.translate_x = new_x;
        this.translate_y = new_y;
        var cx = this.canvas_w / 2, cy = this.canvas_h / 2;
        this.view_center_x = -(new_x - cx) / this.zoom_x;
        this.view_center_y = -(new_y - cy) / this.zoom_y;

        this.redraw();
    }

    set_zoom(zoom_x, zoom_y) {
        this.zoom_x = Math.abs(zoom_x);
        this.zoom_y = Math.abs(zoom_y);
        this.zoom_x = Math.max(Math.min(this.zoom_x, this.limit_zoom[1]), this.limit_zoom[0]);
        this.zoom_y = Math.max(Math.min(this.zoom_y, this.limit_zoom[1]), this.limit_zoom[0]);
        this.zoom_y *= -1;

        this.set_view_center(this.translate_x, this.translate_y);
        this.redraw();
    }

    redraw(mouse_x, mouse_y) {
        this.clear();
        this.ctx.setTransform(this.zoom_x, 0, 0, this.zoom_y, this.translate_x, this.translate_y);
        this.grid();
        var x = (mouse_x - this.translate_x) / this.zoom_x;
        var y = (mouse_y - this.translate_y) / this.zoom_y;

        for (var i in this.functions) {
            this.graph_func(...this.functions[i]);
            this.dot(x, this.functions[i][0].get_y(x), this.functions[i][2]);
        }

        this.dot(x, y);
        this.dot(0, 0);

        this.draw_text_data(x, y);
        return [x, y];
    }
}


class PlotMouseController {
    static controllers = [];
    static controllers_count = 0;
    static zoom_step = 0.25;
    
    constructor(plot, has_deriv = 0) {
        this.plot = plot;
        this.canvas = plot.ctx.canvas;
        this.has_deriv = has_deriv;

        this.start_abs_pos = [0, 0];
        this.start_plot_pos = [plot.translate_x, plot.translate_y];

        this.window_mouse_move_binded = this.window_mouse_move.bind(this);
        this.mouse_down_binded = this.mouse_down.bind(this);
        this.wheel_scroll_binded = this.wheel_scroll.bind(this);
        this.canvas_mouse_move_binded = this.canvas_mouse_move.bind(this);
        this.canvas_mouse_up_binded = this.canvas_mouse_up.bind(this);
        this.create_drag_event_window_binded = this.create_drag_event_window.bind(this);
        this.create_event_handlers_canvas_binded = this.create_event_handlers_canvas.bind(this);
        this.remove_drag_event_window_binded = this.remove_drag_event_window.bind(this);

        this.create_event_handlers_canvas();

        this.index = PlotMouseController.controllers_count;
        PlotMouseController.controllers.push(this);
    }

    window_mouse_move(e) {
        var dx = e.clientX - this.start_abs_pos[0], dy = e.clientY - this.start_abs_pos[1];
        this.plot.set_view_center(this.start_plot_pos[0] + dx, this.start_plot_pos[1] + dy);
    }

    mouse_down(e) {
        this.start_abs_pos = [e.clientX, e.clientY];
        this.start_plot_pos = [this.plot.translate_x, this.plot.translate_y];

        this.create_drag_event_window_binded();
    }

    wheel_scroll(e) {
        var scroll_dir = 0 - Math.sign(e.deltaY);
        var [zx, zy] = this.plot.zoom_xy;

        if (e.altKey) {
            zx += scroll_dir * PlotMouseController.zoom_step;
            this.plot.set_zoom(zx, zx);
        } else {
            if (e.shiftKey) {
                // scroll x -- zoom z
                zx += scroll_dir * PlotMouseController.zoom_step;
            } else {
                // scroll y -- zoom y
                zy += scroll_dir * PlotMouseController.zoom_step;
            }
            this.plot.set_zoom(zx, zy);
        }
    }

    canvas_mouse_move(e){
        var [x, y] = this.plot.redraw(e.offsetX, e.offsetY);
        if(e.altKey && this.has_deriv){
            document.getElementById("derivative_inp_x").value = x;
            document.getElementById("derivative_inp_x").oninput();
        }
    }

    canvas_mouse_up(e){
        if(e.which == 2){
            this.plot.set_zoom(2, 2);
            this.plot.redraw();
        }
    }

    // event creating / deleting methods
    create_drag_event_window() {
        window.addEventListener("mousemove", this.window_mouse_move_binded);
        window.addEventListener("mouseup", this.remove_drag_event_window_binded);
    }

    create_event_handlers_canvas() {
        this.canvas.addEventListener("mouseup", this.canvas_mouse_up_binded);
        this.canvas.addEventListener("mousedown", this.mouse_down_binded);
        this.canvas.addEventListener("wheel", this.wheel_scroll_binded);
        this.canvas.addEventListener("mousemove", this.canvas_mouse_move_binded);
    }

    remove_drag_event_window() {
        window.removeEventListener("mousemove", this.window_mouse_move_binded);
        window.removeEventListener("mouseup", this.remove_drag_event_window_binded);
    }
    // -----------------------------------------not binded methods-------------------------------------------------------------
    remove_event_handlers_for_canvas() {
        this.canvas.removeEventListener("mouseup", this.canvas_mouse_up_binded);
        this.canvas.removeEventListener("mousedown", this.mouse_down_binded);
        this.canvas.removeEventListener("wheel", this.wheel_scroll_binded);
        this.canvas.removeEventListener("mousemove", this.canvas_mouse_move_binded);
    }

    remove_all_event_handlers() {
        this.remove_drag_event_window_binded();
        this.remove_event_handlers_for_canvas();
    }
}