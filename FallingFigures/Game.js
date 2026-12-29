import * as Main from './Main.js';
import * as Storage from './Storage.js';
import * as Consts from './Consts.js';
import * as FallingGame from './FallingGame.js';
import * as LongWorm from './LongWorm.js';
import * as ConstData from './ConstData.js';

const game_zone = document.getElementById("game-zone");
const game_control_pad = document.getElementById("game-control-pad");

export let game_size_x = null;
export let game_size_y = null;
export let game_array = null;
let game_funcs_tbl = null;
let game_score = 0;

export const game_buttons = {
    up: false,
    down: false,
    right: false,
    left: false,

    action1: false
};

const game_zone_visual = document.querySelector(".game-zone-visual");

function updateGameArrayBlocks(force=false) {
    let use_vertical = false;
    if (!force) {
        let ref_block = null;
        document.querySelectorAll('.game-block').forEach(el => {
            if (!el.classList.contains("not-calc-width")) {
                ref_block = el;
            }
        });

        if (ref_block) {
            const hor_blocks_count = game_size_x + 1 + getShowNextFigureZoneSize();
            const block_gap = window.innerHeight * 0.002;
            const block_size = ref_block.offsetHeight;
            use_vertical = hor_blocks_count * (block_gap + block_size) > game_zone_visual.offsetWidth;
        }
    }

    if (use_vertical) {
        game_zone_visual.classList.add("game-zone-visual-vertical");
        document.querySelectorAll('.game-block').forEach(el => {
            if (force || !el.classList.contains("not-calc-width")) {
                el.style.height = el.offsetWidth + 'px';
                el.style.border = `${el.offsetWidth / 10}px solid #2e2e2e93`;
            }
        });
    } else {
        game_zone_visual.classList.remove("game-zone-visual-vertical");
        document.querySelectorAll('.game-block').forEach(el => {
            if (force || !el.classList.contains("not-calc-width")) {
                el.style.width = el.offsetHeight + 'px';
                el.style.border = `${el.offsetHeight / 10}px solid #2e2e2e93`;
            }
        });
    }
}

window.addEventListener('resize', () => updateGameArrayBlocks());

function getShowNextFigureZoneSize() {
    const storage = Storage.getStorage();

    if (storage.show_next_figure && Consts.SHOW_NEXT_FIGURE_GAMES.includes(storage.current_game)) {
        let size = 0;
        for (const figure_set_key of storage.figures_sets) {
            const figure_set = ConstData[figure_set_key];
            if (figure_set[0].length > size) {
                size = figure_set[0].length;
            }
        }
        return size;
    }

    return 0;
}

function gameCreate() {
    const storage = Storage.getStorage();
    const difcl_level = Consts.DIFCL_LEVELS[storage.selected_difcl_level];

    switch (storage.current_game) {
        case 0: {
            const figures = [];
            const figures_mt = [];

            const storage = Storage.getStorage();
            for (const figure_set_key of storage.figures_sets) {
                const figure_set = ConstData[figure_set_key];
                figures_mt.push(figure_set);
                for (const figure of figure_set) {
                    figures.push(figure);
                }
            }

            game_funcs_tbl = FallingGame.start(figures, figures_mt, difcl_level.default_period, difcl_level.period_level_div, storage.selected_random_type, storage.selected_ghost_type, storage.selected_mirroring_enable, getShowNextFigureZoneSize());
            break;
        }

        case 1: {
            game_funcs_tbl = LongWorm.start(difcl_level.default_period, difcl_level.period_level_div, storage.eat_count, storage.leaky_walls);
            break;
        }
    }
}

function realStart() {
    if (game_funcs_tbl) return;

    updateKeyboardLayout();
    gameCreate();
}

function realStop() {
    if (!game_funcs_tbl) return;
    clearInterval(game_funcs_tbl.interval_id)
    game_funcs_tbl.close();
    game_funcs_tbl = null;
}

function gameInterval() {
    if (!game_funcs_tbl) return;
    game_funcs_tbl.control_update();
}

function rawStop() {
    realStop();
    game_zone.replaceChildren();
    game_size_x = null;
    game_size_y = null;
    game_array = null;
    game_score = 0;
}

export function stop() {
    rawStop();
    Main.selectScene("scene-main");
}

export function start() {
    rawStop();
    update_score_show();
    game_array = [];
    
    const settings = Storage.getStorage();
    const gameSize = Consts.GAME_SIZES[settings.selected_game_size];
    game_size_x = gameSize[0];
    game_size_y = gameSize[1];

    let show_next_figure_zone = getShowNextFigureZoneSize();
    let game_size_x_with_additional = game_size_x;
    if (show_next_figure_zone > 0) game_size_x_with_additional += 1 + show_next_figure_zone;

    game_zone.style.gridTemplateColumns = `repeat(${game_size_x_with_additional}, 1fr)`;
    game_zone.style.gridTemplateRows = `repeat(${game_size_y}, 1fr)`;

    for (let iy = 0; iy < game_size_y; iy++) {
        game_array[iy] = [];
        for (let ix = 0; ix < game_size_x_with_additional; ix++) {
            const element = document.createElement("div")
            element.classList.add("game-block");

            if (ix >= game_size_x && !(ix >= game_size_x + 1 && iy < show_next_figure_zone)) {
                element.style.opacity = '0';
            }

            game_array[iy][ix] = element;
            game_zone.appendChild(element);
        }
    }

    setTimeout(updateGameArrayBlocks, 100);
    realStart();
    game_funcs_tbl.interval_id = setInterval(gameInterval, 10);
    Main.selectScene("scene-game");
}

const game_pause = document.getElementById("game-pause");
const game_modal_bg = document.getElementById("game-modal-bg");
const game_over = document.getElementById("game-over");
const game_exit_modal = document.getElementById("game-exit-modal");

export function pause() {
    if (!game_funcs_tbl) return;
    if (game_funcs_tbl.pause_flag) return;
    game_funcs_tbl.pause_flag = true;

    clearInterval(game_funcs_tbl.interval_id);
    game_funcs_tbl.pause();
}

export function unpause() {
    if (!game_funcs_tbl) return;
    if (!game_funcs_tbl.pause_flag) return;
    game_funcs_tbl.pause_flag = false;

    game_funcs_tbl.interval_id = setInterval(gameInterval, 10);
    game_funcs_tbl.unpause();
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

function update_score_show() {
    document.querySelectorAll(".score-show").forEach(el => {
        el.textContent = game_score;
    });
}

export function addScore(add) {
    game_score += add;
    update_score_show();
}

const gameover_text = document.getElementById("gameover-text");

export function gameover(win=false) {
    if (win) {
        gameover_text.textContent = "WIN!";
    } else {
        gameover_text.textContent = "GAMEOVER";
    }

    game_modal_bg.classList.add("selected");
    game_over.classList.add("selected");
    realStop();
}

export function openPauseWindow() {
    if (game_funcs_tbl) {
        game_pause.classList.add("selected");
        game_modal_bg.classList.add("selected");
    }
    pause();
}

document.querySelectorAll(".goto-menu").forEach(el => el.addEventListener("click", stop));

document.querySelectorAll(".pause-continue").forEach(el => el.addEventListener("click", () => {
    game_pause.classList.remove("selected");
    game_exit_modal.classList.remove("selected");
    game_modal_bg.classList.remove("selected");

    unpause();
}));

document.getElementById("pause-game").addEventListener("click", openPauseWindow);

document.getElementById("open-exit-modal").addEventListener("click", () => {
    game_exit_modal.classList.add("selected");
    game_modal_bg.classList.add("selected");

    pause();
});

document.addEventListener("pointerdown", (e) => enableControlPad(e.pointerType === "touch"));
document.addEventListener("pointermove", (e) => enableControlPad(e.pointerType === "touch"));

const guiNames = {}

function bindGuiButton(id, key) {
    guiNames[key] = id;

    const el = document.getElementById(id);
    
    el.addEventListener("pointerdown", () => {
        if (!game_buttons[key] && !el.classList.contains("game-disabled-control")) {
            game_buttons[key] = true;
            if (game_funcs_tbl && !game_funcs_tbl.pause_flag) game_funcs_tbl.control_update();
        }
    });

    const pointerup_cb = () => {
        if (game_buttons[key]) {
            game_buttons[key] = false;
            if (game_funcs_tbl && !game_funcs_tbl.pause_flag) game_funcs_tbl.control_update();
        }
    }

    document.addEventListener("pointerup", pointerup_cb);
    document.addEventListener("pointercancel", pointerup_cb);
}

function bindKeyboardButton(keycode, key) {
    const el = document.getElementById(guiNames[key]);

    document.addEventListener('keydown', (event) => {
        if (event.code === keycode && !game_buttons[key] && !el.classList.contains("game-disabled-control")) {
            game_buttons[key] = true;
            if (game_funcs_tbl && !game_funcs_tbl.pause_flag) game_funcs_tbl.control_update();
        }
    });

    document.addEventListener('keyup', (event) => {
        if (event.code === keycode && game_buttons[key]) {
            game_buttons[key] = false;
            if (game_funcs_tbl && !game_funcs_tbl.pause_flag) game_funcs_tbl.control_update();
        }
    });
}

bindGuiButton("gui-key-up", "up");
bindGuiButton("gui-key-left", "left");
bindGuiButton("gui-key-right", "right");
bindGuiButton("gui-key-down", "down");
bindGuiButton("gui-key-action1", "action1");
bindGuiButton("gui-key-action2", "action2");
bindGuiButton("gui-key-action3", "action3");

bindKeyboardButton("KeyW", "up");
bindKeyboardButton("KeyS", "down");
bindKeyboardButton("KeyA", "left");
bindKeyboardButton("KeyD", "right");
bindKeyboardButton("ArrowUp", "up");
bindKeyboardButton("ArrowDown", "down");
bindKeyboardButton("ArrowLeft", "left");
bindKeyboardButton("ArrowRight", "right");
bindKeyboardButton("Space", "action1");
bindKeyboardButton("Enter", "action1");
bindKeyboardButton("KeyQ", "action2");
bindKeyboardButton("KeyE", "action3");

const keys_list = ["up", "down", "left", "right", "action1", "action2", "action3"];
function updateKeyboardLayout() {
    const enable_list = {}

    enable_list.down = true;
    enable_list.left = true;
    enable_list.right = true;
    enable_list.up = true;

    const storage = Storage.getStorage();
    switch (storage.current_game) {
        case 0:
            enable_list.action1 = true;
            enable_list.action2 = storage.selected_mirroring_enable;
            enable_list.action3 = storage.selected_mirroring_enable;
            break;
    }

    for (const key of keys_list) {
        const el = document.getElementById(guiNames[key]);
        if (Object.hasOwn(enable_list, key) && enable_list[key]) {
            el.classList.remove("game-disabled-control");
        } else {
            el.classList.add("game-disabled-control");
        }
    }
}

updateGameArrayBlocks(true);
