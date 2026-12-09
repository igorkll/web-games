import * as Main from './Main.js';
import * as Storage from './Storage.js';
import * as Consts from './Consts.js';
import * as FallingGame from './FallingGame.js';

const game_zone = document.getElementById("game-zone");
const game_control_pad = document.getElementById("game-control-pad");

export let game_size_x = null;
export let game_size_y = null;
export let game_array = null;
let game_stop_lambda = null;

function updateGameArrayBlocks() {
    if (!game_array) return;

    document.querySelectorAll('.game-block').forEach(el => {
        el.style.width = el.offsetHeight + 'px';
    });
}

function realStart() {
    if (game_stop_lambda) return;
    game_stop_lambda = FallingGame.start();
}

function realStop() {
    if (!game_stop_lambda) return;
    game_stop_lambda();
    game_stop_lambda = null;
}

function rawStop() {
    realStop();
    game_zone.replaceChildren();
    game_size_x = null;
    game_size_y = null;
    game_array = null;
}

export function stop() {
    rawStop();
    Main.selectScene("scene-main");
}

export function start() {
    rawStop();
    game_array = [];
    
    const settings = Storage.getStorage();
    game_size_x = settings.size_x ?? Consts.DEF_SIZE_X;
    game_size_y = settings.size_y ?? Consts.DEF_SIZE_Y;

    game_zone.style.gridTemplateColumns = `repeat(${game_size_x}, 1fr)`;
    game_zone.style.gridTemplateRows = `repeat(${game_size_y}, 1fr)`;

    for (let iy = 0; iy < game_size_y; iy++) {
        game_array[iy] = [];
        for (let ix = 0; ix < game_size_x; ix++) {
            const element = document.createElement("div")
            element.classList.add("game-block");

            game_array[iy][ix] = element;
            game_zone.appendChild(element);
        }
    }

    setTimeout(updateGameArrayBlocks, 100);

    realStart();
    Main.selectScene("scene-game");
}

let old_control_pad_state = false;
function enableControlPad(state) {
    if (state == old_control_pad_state) return;
    old_control_pad_state = state;

    if (state) {
        game_control_pad.classList.add("selected");
    } else {
        game_control_pad.classList.remove("selected");
    }

    updateGameArrayBlocks();
}

document.addEventListener("pointerdown", (e) => enableControlPad(e.pointerType === "touch"));
document.addEventListener("pointermove", (e) => enableControlPad(e.pointerType === "touch"));
