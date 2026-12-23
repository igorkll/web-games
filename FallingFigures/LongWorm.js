import * as Consts from './Consts.js';
import * as ConstData from './ConstData.js';
import * as Game from './Game.js';
import * as Utils from './Utils.js';
import * as Effects from './Effects.js';

let current_game = null;

const WORM_COLORS = [null, "#089700", "#fce300", "#cf1c00"];

function print_game_array() {
    for (let iy = 0; iy < Game.game_size_y; iy++) {
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            Game.game_array[iy][ix].style.backgroundColor = WORM_COLORS[current_game.raw_game_array[iy][ix]];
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

function spawn_eat() {

}

export function start(default_period=1000, period_level_div=1.05, eat_count=2) {
    current_game = {};
    
    current_game.raw_game_array = [];
    for (let iy = 0; iy < Game.game_size_y; iy++) {
        current_game.raw_game_array[iy] = [];
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            current_game.raw_game_array[iy][ix] = 0;
        }
    }

    for (let i = 0; i < 3; i++) {
        current_game.raw_game_array[Math.floor(Game.game_size_y / 2) + i][Math.floor(Game.game_size_x / 2)] = i == 0 ? 2 : 1;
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
        print_game_array();
    };

    timerId = setInterval(timer_cb, current_period);

    function animTimerCb() {
        current_game.figure_blinking_pattern_offset = current_game.figure_blinking_pattern_offset + 1;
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
