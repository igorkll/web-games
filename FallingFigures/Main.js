import * as BackgroundList from 'backgrounds/BackgroundList.js';
import * as Consts from 'Consts.js';

function selectBackground(path) {
    const old_backgrounds = document.querySelectorAll("background");

    old_backgrounds.forEach(old_background => {
        old_background.classList.remove("background-en");
        setTimeout(() => {
            old_background.remove();
        }, Consts.BACKGROUD_OPACITY_DELAY);
    });
}

selectBackground(BackgroundList[0].url);
