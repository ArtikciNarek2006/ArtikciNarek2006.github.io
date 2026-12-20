const cx = 8, cy = 8, cz = 8, layerLedCount = cx * cy;

class Drop {
    constructor() {
        this.rand_led = 0;
        this.delay_dur = 100;
    }

    restart() {
        setTimeout(this.drop.bind(this), my_randInt(10, 50));
    }

    drop() {
        Led.leds[this.rand_led]?.set_led(0);
        this.rand_led = cz * layerLedCount + my_randInt(0, layerLedCount);
        this.delay_dur = my_randInt(90, 140);

        var promise = delay(this.delay_dur).then((() => {
            Led.leds[this.rand_led]?.set_led(0);
            this.rand_led -= layerLedCount;
            Led.leds[this.rand_led]?.set_led(1);
        }).bind(this));

        for (let i = 1; i < cz; i++) {
            promise = promise.delay(this.delay_dur).then((() => {
                Led.leds[this.rand_led]?.set_led(0);
                this.rand_led -= layerLedCount;
                Led.leds[this.rand_led]?.set_led(1);
            }).bind(this));
        }

        promise.delay(this.delay_dur).then(this.restart.bind(this));
    }
}

var drops = [];

function rain(drops_count = 6){
    for(var i = 0; i < drops_count; i++){
        drops[i] = new Drop();
        drops[i].restart();
    }
}

function arduinoLikeSetup() {
    print_console_hints();
    create_led_cube(cx, cy, cz);
    rain(40);
}

function arduinoLikeLoop() {

}