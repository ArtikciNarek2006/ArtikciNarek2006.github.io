class Led {
    static leds = [];
    // call this method in p5.draw() or p5.setup()
    static draw_leds = () => {
        Led.leds.forEach(led => {
            led.draw();
        });
    };

    // led model params
    static size_exp = 1;
    static height = 30 * Led.size_exp;
    static radius = 10 * Led.size_exp;
    static gapR = 12 * Led.size_exp;
    static gapH = 2 * Led.size_exp;

    // leds distance in cube 
    static cube_cord_step = Led.height * (1 + APP.leds_gap_exp);

    // colors
    // static onColor = "#777";
    static onColor = "#7779";
    // static offColor = "#222";
    static offColor = "#2229";

    // precalculated
    static cirlce_y = Led.height - Led.radius;

    constructor(x, y, z) {
        this.leds_id = Led.leds.length;
        Led.leds.push(this);

        this.x = x;
        this.y = y;
        this.z = z;
        this.isOn = false;
    }

    /**
     * <public>
     * set position in cube for led;
     * @param {Number} x 
     * @param {Number} y 
     * @param {Number} z 
     */
    set_pos(x, y, z) { this.x = x; this.y = y; this.z = z; }

    /**
     * <public>
     * turn on/off led;
     */
    toggle_led() { this.isOn = !this.isOn; }

    /**
     * <public>
     * true for led on; false for led off;
     * @param {Boolean} bool 
     */
    set_led(bool) { this.isOn = bool; }


    /**
    * <private>
    * call this method in p5.draw() or p5.setup()
    */
    draw() {
        this.draw2();
    }

    draw1() {
        // call in p5.draw() or p5.setup()
        var p5x = this.x * Led.cube_cord_step, p5y = this.y * Led.cube_cord_step, p5z = this.z * Led.cube_cord_step;

        push();

        ambientMaterial(this.isOn ? Led.onColor : Led.offColor);
        // ambientMaterial(Led.offColor);
        fill(255, 255, 255);

        if (this.isOn) {
            pointLight(255, 255, 255, p5x, p5y - Led.height - 60, p5z);
        }

        translate(p5x, p5y - Led.cirlce_y, p5z);
        sphere(Led.radius);

        translate(0, Led.cirlce_y / 2, 0);
        cylinder(Led.radius, Led.cirlce_y);

        translate(0, (Led.cirlce_y - Led.gapH) / 2, 0);
        cylinder(Led.gapR, Led.gapH);

        pop();
    }


    draw2() {
        // call in p5.draw() or p5.setup()
        var p5x = this.x * Led.cube_cord_step, p5y = this.y * Led.cube_cord_step, p5z = this.z * Led.cube_cord_step;

        push();

        fill(this.isOn ? Led.onColor : Led.offColor);
        // ambientMaterial(Led.offColor);
        // fill(255, 255, 255);

        if (this.isOn) {
            pointLight(255, 255, 255, p5x, p5y - Led.height - 60, p5z);
        }

        translate(p5x, p5y - Led.cirlce_y, p5z);
        sphere(Led.radius);

        translate(0, Led.cirlce_y / 2, 0);
        cylinder(Led.radius, Led.cirlce_y);

        translate(0, (Led.cirlce_y - Led.gapH) / 2, 0);
        cylinder(Led.gapR, Led.gapH);

        pop();
    }
}