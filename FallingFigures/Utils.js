
export function randomInt(min, max) { //включительно
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomFloat(min, max) {
    return Math.random() * (max - min) + min;
}

export function volumeNormalize(volume) {
    return Math.pow(volume, 2);
}
