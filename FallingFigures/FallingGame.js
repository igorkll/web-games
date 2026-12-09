import * as Consts from './Consts.js';
import * as Game from './Game.js';

function set_pixel(x, y, color) {
    const element = Game.game_array[y][x];
    if (color) {
        element.style.backgroundColor = color;
    } else {
        element.style.backgroundColor = "";
    }
}

function get_pixel(x, y) {
    const element = Game.game_array[y][x];
    return element.style.backgroundColor;
}

function is_pixel(x, y) {
    return get_pixel(x, y) != "";
}

function rotate_figure(figure, times = 1) {
    let result = figure.map(row => [...row]);

    times = ((times % 4) + 4) % 4;

    for (let i = 0; i < times; i++) {
        result = result[0].map((_, x) =>
            result.map(row => row[x]).reverse()
        );
    }

    return result;
}

function burn_line(burn_index) {
    for (let iy = burn_index - 1; iy >= 0; iy--) {
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            set_pixel(ix, iy + 1, get_pixel(ix, iy));
        }
    }

    for (let ix = 0; ix < Game.game_size_x; ix++) {
        set_pixel(ix, 0, null);
    }
}

function burn_line_check() {
    for (let iy = 0; iy < Game.game_size_y; iy++) {
        let line_exists = true;
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            if (!is_pixel(ix, iy)) {
                line_exists = false;
                break;
            }
        }

        if (line_exists) {
            burn_line(iy);
            return true; //remove one line
        }
    }

    return false;
}

export function start(default_period=1000, period_level_div=1.05) {
    let current_period = default_period;
    let timerId = null;

    let timer_cb;
    const change_timer_period = (new_period) => {
        clearInterval(timerId);
        timerId = setInterval(timer_cb, new_period);
    };

    const div_timer_period = () => {
        current_period = current_period / period_level_div;
        if (current_period < Consts.MIN_GAME_TIMER_PERIOD) current_period = Consts.MIN_GAME_TIMER_PERIOD;
        change_timer_period(current_period);
    };

    timer_cb = () => {
        if (burn_line_check()) div_timer_period();

        
    };

    timerId = setInterval(timer_cb, current_period);

    let old_game_buttons = null;
    return {
        close: () => {
            clearInterval(timerId);
        },
        control_update: () => {
            if (Game.game_buttons.down) {
                change_timer_period(current_period / 2);
            } else {
                change_timer_period(current_period);
            }

            if (Game.game_buttons.left && old_game_buttons.left) {
                
            }
            
            old_game_buttons = {...Game.game_buttons};
        }
    };
}
