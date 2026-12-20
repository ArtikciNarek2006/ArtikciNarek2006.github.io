/**
 * 
 * @param {Number} min 
 * @param {Number} max 
 * @returns Random double within range [min, max);
 */
function my_random(min, max) { return Math.random() * (max - min) + min; }

/**
 * 
 * @param {Number} min 
 * @param {Number} max 
 * @returns Random integer within range [min, max);
 */
function my_randInt(min, max) { return Math.floor(my_random(min, max)); }


// try to not use
function delay(t, val) {
    return new Promise(resolve => setTimeout(resolve, t, val));
}

Promise.prototype.delay = function (t) {
    return this.then(function (val) {
        return delay(t, val);
    });
}
