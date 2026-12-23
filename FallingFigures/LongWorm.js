import * as Consts from './Consts.js';
import * as ConstData from './ConstData.js';
import * as Game from './Game.js';
import * as Utils from './Utils.js';
import * as Effects from './Effects.js';

let current_game = null;

const EMPTY_ID = 0;
const BODY_ID = 1;
const HEAD_ID = 2;
const EAT_ID = 3;
const SUPER_EAT_ID = 4;

const super_eat_color2 = "#c100cf";
const worm_colors = [null, "#089700", "#fce300", "#cf1c00", "#7c00cf"];

function print_game_array() {
    for (let iy = 0; iy < Game.game_size_y; iy++) {
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            const id = current_game.raw_game_array[iy][ix];
            const el = Game.game_array[iy][ix];

            if (id == SUPER_EAT_ID && current_game.blinking_pattern_offset % 2 == 0) {
                el.style.backgroundColor = super_eat_color2;
            } else {
                el.style.backgroundColor = worm_colors[id];
            }

            //el.textContent = current_game.worm_levels[iy][ix];
        }
    }

    for (let iy = 0; iy < Game.game_size_y; iy++) {
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            const el = Game.game_array[iy][ix];
            if (el.style.backgroundColor == "") {
                el.classList.remove("game-block-used");
            } else {
                el.classList.add("game-block-used");
            }
        }
    }
}

function spawn_eat(supereat=false) {
    while (true) {
        let ix = Utils.randomInt(0, Game.game_size_x - 1);
        let iy = Utils.randomInt(0, Game.game_size_y - 1);
        
        if (current_game.raw_game_array[iy][ix] == EMPTY_ID) {
            current_game.raw_game_array[iy][ix] = supereat ? SUPER_EAT_ID : EAT_ID;
            break;
        }
    }
}

function gameover() {
    Effects.playSound("gameover");
    Game.gameover();
}

function game_process() {
    for (let iy = 0; iy < Game.game_size_y; iy++) {
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            const id = current_game.raw_game_array[iy][ix];
            
        }
    }
}

export function start(default_period=1000, period_level_div=1.05, eat_count=2) {
    current_game = {};
    current_game.blinking_pattern_offset = 0;
    
    current_game.raw_game_array = [];
    current_game.worm_levels = [];
    for (let iy = 0; iy < Game.game_size_y; iy++) {
        current_game.raw_game_array[iy] = [];
        current_game.worm_levels[iy] = [];
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            current_game.raw_game_array[iy][ix] = 0;
            current_game.worm_levels[iy][ix] = 0;
        }
    }

    const def_worm_len = 3;
    for (let i = 0; i < def_worm_len; i++) {
        const iy = Math.floor(Game.game_size_y / 2) + i;
        const ix = Math.floor(Game.game_size_x / 2);
        current_game.raw_game_array[iy][ix] = i == 0 ? 2 : 1;
        if (i > 0) {
            current_game.worm_levels[iy][ix] = def_worm_len - i;
        }
    }

    for (let i = 0; i < eat_count; i++) {
        spawn_eat();
    }

    print_game_array();

    let current_period = default_period;
    let timerId = null;

    let timer_cb;
    const change_timer_period = (new_period) => {
        if (timerId) clearInterval(timerId);
        timerId = setInterval(timer_cb, new_period);
    };

    const timer_restart = () => {
        if (Game.game_buttons.down) {
            change_timer_period(current_period / Consts.SPEED_UP_GAME_BOOST);
            return true;
        } else {
            change_timer_period(current_period);
        }
        return false;
    };

    const div_timer_period = () => {
        current_period = current_period / period_level_div;
        if (current_period < Consts.MIN_GAME_TIMER_PERIOD) current_period = Consts.MIN_GAME_TIMER_PERIOD;
        timer_restart();
    };

    timer_cb = () => {
        game_process();
        print_game_array();
    };

    timerId = setInterval(timer_cb, current_period);

    function animTimerCb() {
        current_game.blinking_pattern_offset = current_game.blinking_pattern_offset + 1;
        print_game_array();
    }

    const animTimerInterval = 100;
    let animTimerId = setInterval(animTimerCb, animTimerInterval);
    
    return {
        close: () => {
            if (!current_game) return;
            if (timerId) {
                clearInterval(timerId);
                timerId = null;
            }
            if (animTimerId) {
                clearInterval(animTimerId);
                animTimerId = null;
            }
            current_game = null;
        },
        pause: () => {
            if (!current_game) return;
            if (timerId) {
                clearInterval(timerId);
                timerId = null;
            }
            if (animTimerId) {
                clearInterval(animTimerId);
                animTimerId = null;
            }
        },
        unpause: () => {
            if (!current_game) return;
            if (!timerId) {
                timer_restart();
            }
            if (!animTimerId) {
                animTimerId = setInterval(animTimerCb, animTimerInterval);
            }
        },
        control_update: () => {
        }
    };
}
