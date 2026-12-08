import * as BackgroundList from './backgrounds/BackgroundList.js';
import * as Consts from './Consts.js';

function selectBackground(path) {
    const old_backgrounds = document.querySelectorAll(".background");

    old_backgrounds.forEach(old_background => {
        old_background.classList.add("background-low");
    });

    setTimeout(() => {
        old_backgrounds.forEach(old_background => {
            old_background.remove();
        });
    }, Consts.BACKGROUD_OPACITY_DELAY);

    const new_background = document.createElement("img");
    new_background.classList.add("background");
    
    new_background.src = path;

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            new_background.classList.add("background-en");
        });
    });

    document.body.appendChild(new_background);
}

selectBackground(BackgroundList.list[0].url);

setTimeout(() => selectBackground(BackgroundList.list[1].url), 2000);
