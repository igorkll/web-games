import * as BackgroundList from './backgrounds/BackgroundList.js';
import * as MusicList from './music/MusicList.js';
import * as SoundsList from './sounds/SoundsList.js';
import * as Consts from './Consts.js';
import * as Game from './Game.js';
import * as Storage from './Storage.js';
import * as Settings from './Settings.js';
import * as Utils from './Utils.js';
import * as Effects from './Effects.js';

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

function fillSelecterSelect(selecter, index) {
    for (const child of selecter.children) {
        child.classList.remove("selected");
    }
    selecter.children[index].classList.add("selected");
}

function fillSelecter(selecter, list, callback) {
    selecter.replaceChildren();

    let index = 0;
    list.forEach(listElement => {
        const local_index = index;
        const element = document.createElement("div");
        element.classList.add("menu-selecter-item");
        element.textContent = listElement.title;
        element.addEventListener("click", () => {
            fillSelecterSelect(selecter, local_index);
            callback(list[local_index], local_index);
        });
        selecter.appendChild(element);
        index++;
    });
}

function bindSelecter(selecter, callback) {
    for (let i = 0; i < selecter.children.length; i++) {
        const el = selecter.children[i];
        el.addEventListener("click", () => {
            fillSelecterSelect(selecter, i);
            callback(el, i);
        });
    }
}

export function selectScene(id) {
    for (const child of document.body.children) {
        child.classList.remove("selected");
    }

    document.getElementById(id).classList.add("selected");
}

// --------------------------------------------

Effects.preloadSounds(SoundsList.list);

const selecterBackground = document.getElementById("selecter-background");
const selecterMusic = document.getElementById("selecter-music");
const selecterRndType = document.getElementById("selecter-rnd-type");
const selecterGhostType = document.getElementById("selecter-ghost-type");
const selecterDifclLevel = document.getElementById("selecter-difcl-level");
const selecterGameSize = document.getElementById("selecter-game-size");
const auto_fullscreen = document.getElementById("menu-auto-fullscreen");

const _settings = Storage.getStorage();
const default_selected_background = _settings.selected_background ?? Consts.DEF_SELECTED_BACKGROUND;
const default_selected_music = _settings.selected_music ?? Consts.DEF_SELECTED_MUSIC;

fillSelecter(selecterBackground, BackgroundList.list, (selectedElement, index) => {
    const local_settings = Storage.getStorage();
    local_settings.selected_background = index;
    Storage.setStorage(local_settings);

    selectBackground(selectedElement.url);
});

fillSelecter(selecterMusic, MusicList.list, (selectedElement, index) => {
    const local_settings = Storage.getStorage();
    local_settings.selected_music = index;
    Storage.setStorage(local_settings);

    selectMusic(selectedElement.url);
});

bindSelecter(selecterRndType, (selectedElement, index) => {
    const local_settings = Storage.getStorage();
    local_settings.selected_random_type = index;
    Storage.setStorage(local_settings);
});

bindSelecter(selecterGhostType, (selectedElement, index) => {
    const local_settings = Storage.getStorage();
    local_settings.selected_ghost_type = index;
    Storage.setStorage(local_settings);
});

fillSelecter(selecterDifclLevel, Consts.DIFCL_LEVELS, (selectedElement, index) => {
    const local_settings = Storage.getStorage();
    local_settings.selected_difcl_level = index;
    Storage.setStorage(local_settings);
});

bindSelecter(selecterGameSize, (selectedElement, index) => {
    const local_settings = Storage.getStorage();
    local_settings.selected_game_size = index;
    Storage.setStorage(local_settings);
});

fillSelecterSelect(selecterBackground, default_selected_background);
fillSelecterSelect(selecterMusic, default_selected_music);
fillSelecterSelect(selecterRndType, _settings.selected_random_type ?? Consts.DEF_SELECTED_RANDOM_TYPE);
fillSelecterSelect(selecterGhostType, _settings.selected_ghost_type ?? Consts.DEF_SELECTED_GHOST_TYPE);
fillSelecterSelect(selecterDifclLevel, _settings.selected_difcl_level ?? Consts.DEF_SELECTED_DIFCL_LEVEL);
fillSelecterSelect(selecterGameSize, _settings.selected_game_size ?? Consts.DEF_SELECTED_GAME_SIZE);
auto_fullscreen.checked = _settings.auto_fullscreen ?? true;

const audio = new Audio();
audio.loop = true;

let musicStarted = false;

export function setMusicVolume(volume) {
    audio.volume = volume;
}

export function selectMusic(path) {
    musicStarted = true;
    if (path) {
        audio.src = path;
        setMusicVolume(Settings.calcMusicVolume(Storage.getStorage()));
        audio.load();
        audio.play();
    } else {
        audio.src = '';
        audio.pause();
    }
}

export function userLeave() {
    if (audio) audio.pause();
    Game.openPauseWindow();
}

export function userBack() {
    if (audio) audio.play();
}

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        userLeave();
    } else {
        userBack();   
    }
});

window.addEventListener('blur', userLeave);
window.addEventListener('focus', userBack);

selectBackground(BackgroundList.list[default_selected_background].url, true);

function startMusic() {
    if (!musicStarted) {
        selectMusic(MusicList.list[Storage.getStorage().selected_music].url);
    }
}

document.addEventListener("click", startMusic);

auto_fullscreen.addEventListener("change", (event) => {
    const settings = Storage.getStorage();
    settings.auto_fullscreen = event.target.checked;
    Storage.setStorage(settings);
});

const sceneGame = document.getElementById("scene-game")
function toggleFullscreenMode(state) {
    if (state) {
        document.documentElement.requestFullscreen();
        sceneGame.classList.add("game-fullscreen-padding-top");
    } else {
        document.exitFullscreen();
        sceneGame.classList.remove("game-fullscreen-padding-top");
    }
}

document.getElementById("fullscreen-game").addEventListener("click", () => {
    toggleFullscreenMode(!document.fullscreenElement);
});

let lockStartButton = false;
document.getElementById("start-game").addEventListener("click", () => {
    if (lockStartButton) return;
    lockStartButton = true;

    startMusic();

    setTimeout(() => {
        lockStartButton = false;

        const settings = Storage.getStorage();
        
        if (settings.auto_fullscreen && !document.fullscreenElement) {
            toggleFullscreenMode(true);
        }
        
        Game.start();
    }, 100);
});

const reset_settings = () => {
    const settings = Storage.getStorage();
    settings.selected_background = Consts.DEF_SELECTED_BACKGROUND;
    settings.selected_music = Consts.DEF_SELECTED_MUSIC;
    settings.selected_random_type = Consts.DEF_SELECTED_RANDOM_TYPE;
    settings.selected_ghost_type = Consts.DEF_SELECTED_GHOST_TYPE;
    settings.selected_difcl_level = Consts.DEF_SELECTED_DIFCL_LEVEL;
    settings.selected_game_size = Consts.DEF_SELECTED_GAME_SIZE;
    settings.auto_fullscreen = true;
    settings.figures_sets = structuredClone(Consts.FIGURES_SETS_DEFAULT_ENABLED);
    Storage.setStorage(settings);
};

if (!_settings.settings_reseted) {
    _settings.settings_reseted = true;
    Storage.setStorage(_settings);
    reset_settings();
}

document.getElementById("main-settings-reset").addEventListener("click", () => {
    reset_settings();

    const settings = Storage.getStorage();

    fillSelecterSelect(selecterBackground, settings.selected_background);
    fillSelecterSelect(selecterMusic, settings.selected_music);
    fillSelecterSelect(selecterRndType, settings.selected_random_type);
    fillSelecterSelect(selecterGhostType, settings.selected_ghost_type);
    fillSelecterSelect(selecterDifclLevel, settings.selected_difcl_level);
    fillSelecterSelect(selecterGameSize, settings.selected_game_size);

    auto_fullscreen.checked = settings.auto_fullscreen;

    selectBackground(BackgroundList.list[settings.selected_background].url);
    selectMusic(MusicList.list[settings.selected_music].url);
    updateEnabledFiguresSets();
});

document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// --------------------------------------------

const all_figures_set = ["figures_1", "figures_2", "figures_2a", "figures_3", "figures_3a", "figures_4", "figures_4a", "figures_5", "figures_6", "figures_7"];
const figures_set_buttons = [];
for (const figure_set of all_figures_set) {
    const figure_set_button = document.getElementById(figure_set);
    figure_set_button.addEventListener("click", () => {
        const settings = Storage.getStorage();

        if (settings.figures_sets.includes(figure_set)) {
            if (settings.figures_sets.length > 1) {
                settings.figures_sets = settings.figures_sets.filter(checkSet => checkSet != figure_set);
            }
        } else {
            settings.figures_sets.push(figure_set);
        }

        Storage.setStorage(settings);

        updateEnabledFiguresSets();
    });
    figures_set_buttons.push(figure_set_button);
}

function updateEnabledFiguresSets() {
    const settings = Storage.getStorage();

    for (const figure_set_button of figures_set_buttons) {
        figure_set_button.classList.remove("selected");
    }

    for (const enabled_figure_set of settings.figures_sets) {
        document.getElementById(enabled_figure_set).classList.add("selected");
    }
}

updateEnabledFiguresSets();

