var bg_and_ghost_parts_count;
var bg_color_s = 0, bg_color_s_map, bg_color_l,
    color_component_i_min, color_component_i_max, color_component_exp = 1;
var ghost_h = 0, ghost_l = 0, ghost_l_map;
var color1_h_exp;
var color2_max;
var color3_r_exp, color3_g_exp, color3_map_b;
var color4_r_exp, color4_g_exp, color4_map_b;
var color5_r_exp, color5_g_exp, color5_map_b;
var color6_r_exp, color6_g_exp, color6_map_b;


function create_map(iMin, iMax, oMin, oMax) {
    var part = (oMax - oMin) / (iMax - iMin);
    return { exp: part, delta: (-iMin * part) + oMin };
}

function create_color_func() {
    var color_func = (i, j, audio_val, bar_height) => "red";

    switch (settings.colorMode) {
        case 1:
            color_func = (i, j, audio_val, bar_height) => `hsl(${i * color1_h_exp}, 60%, ${audio_val * 40 + 30}%)`;
            break;
        case 2:
            color_func = (i, j, audio_val, bar_height) => {
                var r = 255 - map(bar_height * i, 0, color2_max, 130, 220);
                var g = 200 * (i / dataArrayLength);
                var b = map(i, (-1 * dataArrayLength), dataArrayLength, 80, 100);
                return `rgb(${r}, ${g}, ${b})`;
            };
            break;
        case 3:
            color_func = (i, j, audio_val, bar_height) => {
                return `rgb(${bar_height + (i * color3_r_exp)
                    }, ${i * color3_g_exp
                    }, ${j * color3_map_b.exp + color3_map_b.delta
                    })`;
            };
            break;
        case 4:
            color_func = (i, j, audio_val, bar_height) => {
                return `rgb(${bar_height + (i * color4_r_exp)
                    }, ${i * color4_g_exp
                    }, ${j * color4_map_b.exp + color4_map_b.delta
                    })`;
            };
            break;
        case 5:
            color_func = (i, j, audio_val, bar_height) => {
                return `rgb(${bar_height + (i * color5_r_exp)
                    }, ${i * color5_g_exp
                    }, ${j * color5_map_b.exp + color5_map_b.delta
                    })`;
            };
            break;
        case 6:
            color_func = (i, j, audio_val, bar_height) => {
                return `rgb(${bar_height + (i * color6_r_exp)
                    }, ${i * color6_g_exp
                    }, ${j * color6_map_b.exp + color6_map_b.delta
                    })`;
            };
            break;
    }

    return color_func;
}

function create_constant_color_parts() {
    // bg and color constants
    color_component_i_min = Math.trunc(dataArrayLength * settings.reactionStart);
    color_component_i_max = Math.ceil(dataArrayLength * settings.reactionEnd);
    bg_and_ghost_parts_count = (color_component_i_max - color_component_i_min);
    color_component_exp = 1 / (audioMaxVal * settings.reactionMultiplier) / bg_and_ghost_parts_count;

    bg_color_s = settings.backgroundSaturationMin;
    bg_color_s_map = create_map(0, 1, settings.backgroundSaturationMin, settings.backgroundSaturationMax);
    bg_color_l = 0;

    ghost_h = 0;
    ghost_l = 0;
    ghost_l_map = create_map(0, 1, settings.trailLightnessMin, settings.trailLightnessMax);

    // bar viz color constants
    color1_h_exp = 200 / dataArrayLength;
    color2_max = settings.fftSize * audioMaxVal;

    color3_r_exp = 25 / dataArrayLength;
    color3_g_exp = 250 / dataArrayLength;
    color3_map_b = create_map(dataArrayLength, (2 * dataArrayLength), 50, 250);

    color4_r_exp = 25 / dataArrayLength;
    color4_g_exp = 250 / dataArrayLength;
    color4_map_b = create_map((-2 * dataArrayLength), (-dataArrayLength), 50, 250);

    color5_r_exp = 25 / dataArrayLength;
    color5_g_exp = 250 / dataArrayLength;
    color5_map_b = create_map((-dataArrayLength), dataArrayLength, 50, 250);

    color6_r_exp = 25 / dataArrayLength;
    color6_g_exp = 250 / dataArrayLength;
    color6_map_b = create_map(0, dataArrayLength, 50, 250);
}

function clearBackground() {
    ctx.fillStyle = `hsla(${settings.backgroundHue}, ${bg_color_s}%, ${bg_color_l}%, ${settings.backgroundAlpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function react_bg_and_ghost() {
    var color_component = 0;
    for (let i = color_component_i_min; i < color_component_i_max; i += 1) {
        color_component += dataArray[i];
    }
    color_component *= color_component_exp;
    color_component = color_component > 1 ? 1 : color_component;

    if (settings.backgroundReactive) {
        bg_color_s = color_component * bg_color_s_map.exp + bg_color_s_map.delta;
        bg_color_l = settings.backgroundLightness * color_component;
    }

    if (settings.mouseTrail) {
        ghost_h = (ghost_h + settings.trailHueStep) % 360;
        ghost_l = color_component * ghost_l_map.exp + ghost_l_map.delta;
        if (settings.reactiveTrailRadius) {
            ghost_r = color_component * ghost_r_map.exp + ghost_r_map.delta;
        }
    }
}

function draw_ghost() {
    if (!mouse || !last_mouse) return;
    if (!settings.hideIdleTrail || mouse.x !== last_mouse.x || mouse.y !== last_mouse.y) {
        ctx.fillStyle = `hsl(${ghost_h}, ${settings.trailSaturation}%, ${ghost_l}%)`;
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = Math.trunc(ghost_r) * 2;
		ctx.filter = `blur(${ctx.lineWidth}px)`;

        //ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(last_mouse.x, last_mouse.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(mouse.x, mouse.y, ghost_r, ghost_r, 0, 0, 2 * Math.PI);
        ctx.fill();

        ctx.filter = "none";
    }
    last_mouse = mouse;
}

function draw_bar_visualization(viz_index_x = 0, j_delta = 1) {
    ctx.beginPath();
    var x = 0, i, j = dataArrayLength * (viz_index_x - (j_delta == 1 ? 1 : 0)), audio_val;
    for (i = 0; i < dataArrayLength; i++, j += j_delta, x += bar_width) {
		audio_val = dataArray[i] / audioMaxVal;
        bar_height = audio_val * bar_height_exp + bar_height_delta;
		
        ctx.fillStyle = color(i, j, audio_val, bar_height);
        ctx.fillRect(x, 0, bar_width + 1, bar_height);
    }
}

function draw_line_visualization(viz_index_x = 0, j_delta = 1) {
    ctx.beginPath();
    var x = bar_width / 2, i, j = dataArrayLength * (viz_index_x - (j_delta == 1 ? 1 : 0)), audio_val, bar_height;
	ctx.lineWidth = viz_line_width;
	bar_height = dataArray[0] / audioMaxVal * bar_height_exp + bar_height_delta + line_y_delta;
	ctx.moveTo(0, bar_height);
	ctx.lineTo(x, bar_height);
    for (i = 0; i < dataArrayLength; i++, j += j_delta, x += bar_width) {
		audio_val = dataArray[i] / audioMaxVal;
        bar_height = audio_val * bar_height_exp + bar_height_delta;
		ctx.lineTo(x, bar_height + line_y_delta);
    }
	if(settings.tintLineFromTrail){
		ctx.strokeStyle = `hsl(${ghost_h}, ${settings.trailSaturation}%, ${ghost_l}%)`
	}else{
		ctx.strokeStyle = ctx.fillStyle;
		//ctx.strokeStyle = `hsl(${ghost_h}, ${settings.trailSaturation}%, ${ghost_l}%)`;
	}
	ctx.stroke();
}

function draw_visualizer() {
    var i, j, dx, dy;
    for (j = 0; j < viz_count_y; j += 1) {
        for (i = 0; i < viz_count_x; i += 1) {
            dx = ((settings.shape[j][i][0] == 1) ? i : (i + 1)) * viz_w;
            dy = ((settings.shape[j][i][1] == 1) ? j : (j + 1)) * viz_h;
            ctx.setTransform(settings.shape[j][i][0], 0, 0, settings.shape[j][i][1], dx, dy);
			if(settings.bars){
				draw_bar_visualization(i, settings.shape[j][i][0]);
			}
			if(settings.line){
				draw_line_visualization(i, settings.shape[j][i][0])
			}
        }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
}


function init_draw() {
    window.color = create_color_func();
    create_constant_color_parts();
}

function draw() {
    if (settings.backgroundReactive || settings.mouseTrail) {
        react_bg_and_ghost();
    }
    if (settings.mouseTrail) {
        draw_ghost();
    }
    if (settings.bars || settings.line) {
        draw_visualizer();
    }
}