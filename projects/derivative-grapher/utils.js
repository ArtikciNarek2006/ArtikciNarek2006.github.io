const TWO_PI = 2 * Math.PI, PI = Math.PI, HALf_PI = Math.PI / 2;


class MathFunc {
    constructor(func_text, kw_args = {}) {
        this.func = func_text;
        this.x_name = (kw_args["x_name"]) ? kw_args["x_name"] : "x";
        this.limit_x = (Array.isArray(kw_args["limit_x"])) ? kw_args["limit_x"] : [-Infinity, Infinity];
        this.limit_y = (Array.isArray(kw_args["limit_y"])) ? kw_args["limit_y"] : [-Infinity, Infinity];

        this.func_obj = eval(`(${this.x_name}) => {return ${this.func}; }`);
    }
    get_y(x) {
        if ((x >= this.limit_x[0]) && (x <= this.limit_x[1])) {
            var val = this.func_obj(x);
            if ((val < this.limit_y[0]) || (val > this.limit_y[1])) {
                return undefined;
            }
            return val;
        }
        return undefined;
    }
}
