import * as BackgroundList from './backgrounds/BackgroundList.js';
import * as MusicList from './music/MusicList.js';
import * as Consts from './Consts.js';

export function selectBackground(path, instantly=false) {
    const old_backgrounds = document.querySelectorAll(".background");

    if (instantly) {
        old_backgrounds.forEach(old_background => {
            old_background.remove();
        });
    } else {
        old_backgrounds.forEach(old_background => {
            old_background.classList.add("background-low");
        });

        setTimeout(() => {
            old_backgrounds.forEach(old_background => {
                old_background.remove();
            });
        }, Consts.BACKGROUD_OPACITY_DELAY);
    }

    const new_background = document.createElement("img");
    new_background.classList.add("background");
    new_background.src = path;
    if (instantly) {
        new_background.classList.add("background-en");
        document.body.appendChild(new_background);
    } else {
        document.body.appendChild(new_background);
        new_background.getBoundingClientRect();
        new_background.classList.add("background-en");
    }
}

const audio = new Audio();
audio.loop = true;

let musicStarted = false;

export function selectMusic(path) {
    musicStarted = true;
    audio.src = path;
    audio.load();
    audio.play();
}

selectBackground(BackgroundList.list[0].url, true);

document.addEventListener("click", () => {
    if (!musicStarted) {
        selectMusic(MusicList.list[0].url);
    }
});
