function degToRad(degrees) { return degrees * (Math.PI / 180); }
function radToDeg(radians) { return radians * (180 / Math.PI); }

var canvas, ctx, translate, direction, cords;
var exp = 0.6, angle = 30, max_brench_len = 120, rand_ang = 10,
    min_brench_len = 5, change_brench_width = true;

function line(len) {
    ctx.beginPath();
    ctx.moveTo(cords[0], cords[1]);
    if(change_brench_width){
        ctx.lineWidth = Math.ceil(Math.abs(len * (1 - exp) * 0.3));
    }else{
        ctx.lineWidth = 1;
    }
    var x = Math.cos(degToRad(direction)) * len;
    var y = Math.sin(degToRad(direction)) * len;
    cords = [translate[0] + x, translate[1] + y];
    ctx.lineTo(translate[0] + x, translate[1] + y);
    ctx.stroke();
}

function brench(len) {
    if (len > 0) {
        line(-len);
        var backup = [direction, translate, cords];
        if (len > min_brench_len) {
            direction += angle + (Math.round(Math.random() * rand_ang));
            translate = cords;
            brench(len * exp);
        }
        direction = backup[0];
        translate = backup[1];
        cords = backup[2];
        if (len > min_brench_len) {
            direction -= angle + (Math.round(Math.random() * rand_ang));
            translate = cords;
            brench(len * exp);
        }
    }
}

function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    translate = [canvas.width / 2, canvas.height];
    direction = 90;
    cords = translate;

    ctx.beginPath();
    ctx.moveTo(cords[0], cords[1]);
    ctx.strokeStyle = "#eeeeee";
    brench(max_brench_len);
}

window.addEventListener("wheel", (e) => {
    if (e.altKey) {
        exp = Math.abs(exp - (e.deltaY / 8000)) % 0.86;
    } else if (e.shiftKey) {
        max_brench_len = Math.abs(max_brench_len - (e.deltaY / 80));
    } else {
        angle += e.deltaY / 50;
    }
    console.log(`Angle = ${angle}; Exp = ${exp}; Max brench len: ${max_brench_len}; Rand_angle: ${rand_ang}`);
    update();
});

window.onresize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    update();
}

window.onload = () => {
    console.log("Angle change: mouse wheel scrolling in Y axis;");
    console.log("Exp change: mouse wheel + alt key;");
    console.log("Max Brench len change: mouse wheel + shift key;");
    canvas = document.getElementById("canvas");
    ctx = canvas.getContext("2d");
    max_brench_len = Math.max(60, Math.min(window.innerHeight * 0.36, window.innerWidth * 0.4));
    window.onresize();
}