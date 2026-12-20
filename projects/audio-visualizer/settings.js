const layouts = {
    mirrored: [[[-1, -1], [1, -1]], [[-1, 1], [1, 1]]],
    single: [[[1, -1]]],
    stacked: [[[1, -1]], [[1, 1]]],
    sideBySide: [[[-1, -1], [1, -1]]]
};

const defaults = {
    fftSize: 1024,
    layout: "mirrored",
    shape: layouts.mirrored,
    colorMode: 5,
    canvasWidth: 1,
    canvasHeight: 1,
    barMin: 0.02,
    barMax: 0.8,
    linePosition: 0.95,
    lineWidth: 0.001,
    bars: true,
    line: true,
    fps: false,
    colorShortcuts: true,
    backgroundReactive: true,
    backgroundHue: 230,
    backgroundSaturationMin: 30,
    backgroundSaturationMax: 40,
    backgroundLightness: 15,
    backgroundAlpha: 0.15,
    reactionStart: 0,
    reactionEnd: 0.2,
    reactionMultiplier: 0.7,
    mouseTrail: false,
    hideIdleTrail: false,
    reactiveTrailRadius: false,
    tintLineFromTrail: false,
    trailSaturation: 80,
    trailLightnessMin: 30,
    trailLightnessMax: 65,
    trailRadiusMin: 0.015,
    trailRadiusMax: 0.04,
    trailHueStep: 3
};

let settings = { ...defaults };
