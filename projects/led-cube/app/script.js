function print_console_hints() {
    console.log(`<----USEAGE HELPER---->`);
    console.log(`code.js must contain arduinoLikeSetup() and arduinoLikeLoop() functions`);
    console.log("create_led_cube(count_x, count_y, count_z); -> creates and arrange leds on screen");
    console.log(`custom leds can be created by {new led(x, y, z);} command`);
    console.log(`n-th led can be accessed like "Led.leds[n]"`);
    console.log(`led.toggle() -> turn on/off led.`);
    console.log(`led.set_led(boolean) -> true => led on; false => led off.`);
    console.log(`other parameters can be changed in /settings.js file`);
    console.log(`Led style can be changed in /app/led.js file`);
    console.log("<----CONTROL---->");
    console.log(`use mouse`);
    console.log(`RIGHT click and move to ROTATE`);
    console.log(`LEFT click and move to MOVE`);
    console.log(`scroll the WHEEL to ZOOM`);
}



/**
 * create and arrange leds of cube
 * @param {*} count_x leds count
 * @param {*} count_y leds count
 * @param {*} count_z leds count
 */
function create_led_cube(count_x, count_y, count_z) {
    var i, j, k;
    for (k = 0; k < count_z; k++) {
        for (j = 0; j < count_y; j++) {
            for (i = 0; i < count_x; i++) {
                new Led(i, -k, -j);
            }
        }
    }
}

function windowResized() {
    resizeCanvas(windowWidth, window.innerHeight);
}

function setup() {
    createCanvas(windowWidth, window.innerHeight, WEBGL);
    // print_console_hints();
    arduinoLikeSetup();
}


function draw() {
    frameRate(APP.frameRate);
    rotateY(frameCount * 0.001);
    arduinoLikeLoop();

    background(APP.bg_color);
    orbitControl(APP.mouseSens, APP.mouseSens, APP.mouseSens); // add control by mouse
    if (APP.noStroke) noStroke();

    if (APP.draw_000) {
        fill("#f00");
        sphere(APP.center_000_radius);
    }

    // createing shadow in objects
    directionalLight(APP.directionalLightColor[0], APP.directionalLightColor[1], APP.directionalLightColor[2], 0, 0, -1);
    ambientLight(APP.ambientLight);

    Led.draw_leds();
}


