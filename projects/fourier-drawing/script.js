function round(number, accuracy = 0) {
    accuracy = 10 ** accuracy;
    return Math.round(number * accuracy) / accuracy;
}
function distance(x, y, x2, y2){
    x -= x2, y -= y2;
    return Math.sqrt(x * x + y * y);
}

// --Desciption--
// -fullname: Discrete Fourier transform
// -link: https://en.wikipedia.org/wiki/Discrete_Fourier_transform
// "x"-is list of input numbers
// "X"-is list of output complex numbers, length is equal to length of "x" input list
// "k"-is index of output value of "X" list
// "N"-is length of "x" list
// "reg"-is regular part of complex output number
// "im"-is imaginary part of complex output number, wich is multiplying by "i"
// ""
function dft(x, amplitude_exp = 1) {
    // const dft_accuracy = 6;
    var X = [];
    const N = x.length, delta_of_part = TWO_PI / N;
    var part_of_equation = 0, n, reg, im, angle;
    for (var k = 0; k < N; k += 1, part_of_equation += delta_of_part) {
        reg = 0, im = 0, angle = 0;
        for (n = 0; n < N; n += 1, angle += part_of_equation) {
            reg += Math.cos(angle) * x[n];
            im -= Math.sin(angle) * x[n];
        }
        X[k] = {
            // reg: round(reg, dft_accuracy),
            // im: round(im, dft_accuracy),
            // frequency: k / N,
            angle: Math.atan2(im, reg),
            delta_angle: delta_of_part * k,
            amplitude: Math.sqrt(reg * reg + im * im) * amplitude_exp
        };
    }
    return X;
}

function get_pixels_from_picture() {
    img.src = prompt("Enter img url", "./test_img.png");
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 10, 10);
    var img_data = ctx.getImageData(10, 10, img.width, img.height).data;
    var input_x = [], input_y = [], y, x, i;
    var r, g, b, a, color;
    for (y = 0; y < img.height; y += 1) {
        for (x = 0; x < img.width; x += 1) {
            i = (y * img.width + x) * 4;
            [r, g, b, a] = img_data.slice(i, i + 4);
            color = (r + g + b) / 3;
            if (color < 10) {
                input_x.push(x);
                input_y.push(y);
            }
        }
    }
    return [input_x, input_y];
}

const PI = Math.PI, TWO_PI = Math.PI * 2, HALF_PI = Math.PI / 2, DEG_30 = Math.PI / 6;