const canvas = document.getElementById("canvas"), img = document.getElementById("img");
var ctx = canvas.getContext("2d");
var width = 0, height = 0, Xx, Xy, Yx, Yy, path = [];
var drawer_x = [], drawer_y = [], d_angle_exp = 1, size_exp = 0.003, interval = 1, int_id, auto_stop = false;


function arrow(x, y, angle, length) {
    angle -= HALF_PI;
    var [x2, y2] = [x + Math.cos(angle) * length, y - Math.sin(angle) * length];
    const headlen = 10;
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2 - headlen * Math.cos(angle - DEG_30), y2 + headlen * Math.sin(angle - DEG_30));
    ctx.lineTo(x2 - headlen * Math.cos(angle + DEG_30), y2 + headlen * Math.sin(angle + DEG_30));
    ctx.lineTo(x2, y2);
    // ctx.fill();
    return [x2 - x, y2 - y];
}

function draw_drawer(objs, x, y, rotation = 0, update = true) {
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#aaa";
    var max_i = objs.length, lastX = x, lastY = y;
    ctx.beginPath();
    for (var i = 1; i < max_i; i += 1) {
        [dx, dy] = arrow(lastX, lastY, objs[i].angle + rotation, objs[i].amplitude);
        arrow(lastX, lastY, objs[i].angle + rotation, objs[i].amplitude);
        lastX += dx;
        lastY += dy;
        if (update) { objs[i].angle -= objs[i].delta_angle * d_angle_exp; }
    }
    ctx.fill();
    ctx.stroke();
    return [lastX, lastY];
}

function draw() {
    [Xx, Xy] = draw_drawer(drawer_x, width * 0.4, height * 0.2, HALF_PI);
    [Yx, Yy] = draw_drawer(drawer_y, width * 0.1, height * 0.5, 0);
    ctx.clearRect(0, 0, width, height);
    [Xx, Yy] = [round(Xx, 4), round(Yy, 4)];
    ctx.lineWidth = 2;
    path.push([Xx, Yy]);
    if ((path[0][0] == Xx) && (path[0][1] == Yy) && (path.length > 1) && auto_stop) {
        clearInterval(int_id);
        setTimeout(() => {
            int_id = setInterval(draw, interval);
            path = [[Xx, Yy]];
            console.log("clear", path[0], Xx, Yy);
        }, 1000);
    }
    // ctx.beginPath();
    // ctx.moveTo(Xx, Xy);
    // ctx.lineTo(Xx, Yy);
    // ctx.moveTo(Yx, Yy);
    // ctx.lineTo(Xx, Yy);
    // ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(path[0][0], path[0][1]);
    var max_i = path.length;
    for (var i = 1; i < max_i; i += 1) {
        ctx.lineTo(...path[i]);
    }
    ctx.stroke();
}

function run([input_x, input_y] = get_pixels_from_picture()) {
    drawer_x = dft(input_x, size_exp);
    drawer_y = dft(input_y, size_exp);
    drawer_x.sort((a, b) => b.amplitude - a.amplitude);
    drawer_y.sort((a, b) => b.amplitude - a.amplitude);
    console.log("X: ", drawer_x);
    console.log("Y: ", drawer_y);

    int_id = setInterval(draw, interval);
}

window.onwheel = (e) => {
    interval += Math.sign(e.deltaY) * 10;
    interval = interval < 10 ? 10 : interval;
    clearInterval(int_id);
    int_id = setInterval(draw, interval);
    console.log("Interval: ", interval);
}

window.onload = () => {
    window.onresize();
};

window.onresize = () => {
    canvas.width = window.innerWidth * 0.95;
    width = canvas.width;
    canvas.height = window.innerHeight * 0.95;
    height = canvas.height;
};


function test_1() {
    var in_x = ['50.000001', '45.162002', '40.92715', '40.283997', '38.876466', '40.221397', '37.140593', '33.197427', '26.799968', '24.917145', '24.754501', '29.502507', '31.964976', '34.896171', '36.901336', '33.73547', '31.174363', '25.678924', '21.254232', '16.147499', '12.84124', '7.4579472', '2.3941139', '0.05022967', '0.69374903', '3.2639855', '9.3739021', '13.695209', '18.377012', '24.014185', '24.620179', '25.679618', '23.542564', '18.561054', '13.276883', '7.2647406', '2.1822755', '-1.536855', '1.6420696', '5.0841699', '10.028061', '13.390065', '17.081373', '20.610153', '26.18506', '30.372042', '34.431422', '36.90461', '34.284384', '31.918171', '26.721976', '24.917578', '24.721767', '31.561326', '35.785675', '40.207156', '38.851831', '39.750822', '40.059468', '42.306406', '47.621697', '52.303089', '57.937759', '59.213709', '61.151549', '59.815163', '62.345824', '65.788034', '72.281711', '74.813738', '76.122767', '70.844045', '68.424101', '65.331812', '62.934554', '66.26453', '68.825637', '74.321076', '78.745768', '83.852501', '87.15876', '92.542053', '97.605886', '99.949773', '99.306249', '96.736012', '90.626096', '86.304789', '81.622986', '75.985815', '75.379821', '74.320382', '76.457437', '81.438947', '86.723118', '92.735261', '97.817726', '101.53686', '98.35793', '94.91583', '89.971939', '86.609934', '82.918627', '79.389847', '73.81494', '69.627958', '65.568578', '63.09539', '65.715616', '68.081829', '73.278024', '75.082422', '75.278233', '68.438674', '64.214325', '59.792844', '61.148169', '60.249178', '59.940532', '57.693594', '52.378303', '51.593548', '50.796079', '50.000001'];
    var in_y = ['221.81328', '222.27571', '218.50879', '213.80615', '208.8048', '202.98346', '198.5496', '195.9712', '198.82229', '202.8561', '207.75523', '210.82661', '214.58829', '218.02795', '223.40776', '227.37205', '231.43143', '233.90461', '231.28439', '228.91817', '223.72198', '221.91758', '221.72177', '228.56133', '232.78567', '237.20716', '235.85183', '236.75082', '237.05947', '239.30641', '244.6217', '249.30309', '254.93776', '256.21371', '258.15155', '256.81516', '259.34582', '262.78803', '269.28171', '271.81374', '273.12277', '267.84404', '265.4241', '262.33181', '259.93455', '263.26453', '265.82563', '271.32107', '275.74576', '280.8525', '284.15876', '289.54205', '294.60588', '296.94977', '296.30625', '293.73601', '287.62609', '283.30479', '278.62298', '272.98581', '272.37982', '271.32038', '273.45743', '278.43894', '283.72312', '289.73526', '294.81773', '298.53686', '295.35794', '291.91583', '286.97194', '283.60993', '279.91862', '276.38984', '270.81494', '266.62795', '262.56857', '260.09539', '262.71561', '265.08183', '270.27802', '272.08242', '272.27823', '265.43867', '261.21433', '256.79284', '258.14817', '257.24918', '256.94053', '254.69359', '249.3783', '244.69691', '239.06224', '237.78629', '235.84845', '237.18484', '234.65418', '231.21197', '224.71829', '222.18626', '220.87723', '226.15596', '228.5759', '231.66819', '234.06545', '230.73547', '228.17437', '222.67893', '218.25424', '213.1475', '209.84124', '204.45795', '199.39412', '197.05023', '197.69375', '200.26399', '206.37391', '210.69521', '215.37702', '221.01419', '221.62018', '221.75725', '221.81313', '221.81328'];
    run([in_x, in_y]);
}