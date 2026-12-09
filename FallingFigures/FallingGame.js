import * as Consts from './Consts.js';
import * as Game from './Game.js';

export function start(default_period=1000, period_level_div=1.05) {
    let current_period = default_period;
    let timerId = null;

    let timer_cb;
    const change_timer_period = (new_period) => {
        current_period = new_period;
        if (current_period < Consts.MIN_GAME_TIMER_PERIOD) current_period = Consts.MIN_GAME_TIMER_PERIOD;
        clearInterval(timerId);
        timerId = setInterval(timer_cb, current_period);
    };

    const div_timer_period = () => {
        change_timer_period(current_period / period_level_div);
    };

    const set_pixel = (x, y, color) => {
        const element = Game.game_array[y][x];
        if (color) {
            element.style.backgroundColor = color;
        } else {
            element.style.backgroundColor = null;
        }
    }

    timer_cb = () => {
        set_pixel(1, 1, "#FF0000");
        set_pixel(2, 2, "#00ff00");
    };

    timerId = setInterval(timer_cb, current_period);

    return () => {
        clearInterval(timerId);
    };
}
