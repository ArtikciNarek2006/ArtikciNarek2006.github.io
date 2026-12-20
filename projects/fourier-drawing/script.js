/** Treat each (x, y) sample as one complex number. */
function fourierCoefficients(points) {
    const size = points.length;
    return Array.from({ length: size }, (_, k) => {
        let real = 0;
        let imaginary = 0;
        for (let n = 0; n < size; n++) {
            const angle = 2 * Math.PI * k * n / size;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const [x, y] = points[n];
            real += x * cos + y * sin;
            imaginary += y * cos - x * sin;
        }
        real /= size;
        imaginary /= size;
        return {
            frequency: k > size / 2 ? k - size : k,
            radius: Math.hypot(real, imaginary),
            phase: Math.atan2(imaginary, real),
            real,
            imaginary
        };
    });
}
