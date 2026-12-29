import * as Consts from './Consts.js';
import * as ConstData from './ConstData.js';
import * as Game from './Game.js';
import * as Utils from './Utils.js';
import * as Effects from './Effects.js';

let current_game = null;

function print_game_array() {
    for (let iy = 0; iy < Game.game_size_y; iy++) {
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            Game.game_array[iy][ix].style.backgroundColor = current_game.raw_game_array[iy][ix];
        }
    }

    let figure = current_game.figure;
    if (current_game.figure_blinking) {
        figure = dot_paint_figure(figure, figure.def_colors, current_game.figure_blinking_pattern_offset);
    }

    const figure_size = figure.length;
    for (let iy = 0; iy < figure_size; iy++) {
        for (let ix = 0; ix < figure_size; ix++) {
            if (figure[iy][ix]) {
                const tix = ix + current_game.figure_x;
                const tiy = iy + current_game.figure_y;
                if (tix >= 0 && tiy >= 0 && tix < Game.game_size_x && tiy < Game.game_size_y) {
                    Game.game_array[tiy][tix].style.backgroundColor = figure[iy][ix];
                }
            }
        }
    }

    for (let iy = 0; iy < Game.game_size_y; iy++) {
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            const el = Game.game_array[iy][ix];
            el.classList.remove("game-block-light");
            if (el.style.backgroundColor == "") {
                el.classList.remove("game-block-used");
            } else {
                el.classList.add("game-block-used");
            }
        }
    }

    if (current_game.figure_blinking) {
        for (let iy = 0; iy < figure_size; iy++) {
            for (let ix = 0; ix < figure_size; ix++) {
                if (figure[iy][ix]) {
                    const tix = ix + current_game.figure_x;
                    const tiy = iy + current_game.figure_y;
                    if (tix >= 0 && tiy >= 0 && tix < Game.game_size_x && tiy < Game.game_size_y) {
                        const el = Game.game_array[tiy][tix];
                        el.classList.add("game-block-light");
                    }
                }
            }
        }
    }

    if (current_game.ghost_type == 1 || current_game.ghost_type == 3) {
        const figure_size = current_game.figure.length;
        for (let iy = 0; iy < figure_size; iy++) {
            for (let ix = 0; ix < figure_size; ix++) {
                if (current_game.figure[iy][ix]) {
                    for (let iy2 = 0; iy2 < Game.game_size_y+figure_size; iy2++) {
                        const tix = ix + current_game.figure_x;
                        const tiy = iy + current_game.figure_y + iy2;
                        if (tix >= 0 && tiy >= 0 && tix < Game.game_size_x && tiy < Game.game_size_y) {
                            if (current_game.raw_game_array[tiy][tix]) {
                                break;
                            } else if (!Game.game_array[tiy][tix].classList.contains("game-block-used")) {
                                Game.game_array[tiy][tix].style.backgroundColor = Consts.COLOR_SHADOW;
                            }
                        }
                    }
                }
            }
        }
    }

    if (current_game.ghost_type == 2 || current_game.ghost_type == 3) {
        const figure_size = current_game.figure.length;
        let figure_y = current_game.figure_y;

        for (let iy2 = 0; iy2 < Game.game_size_y+figure_size; iy2++) {
            figure_y++;
            let collision = false;
            for (let iy = 0; iy < figure_size; iy++) {
                for (let ix = 0; ix < figure_size; ix++) {
                    if (current_game.figure[iy][ix]) {
                        const tix = ix + current_game.figure_x;
                        const tiy = iy + figure_y;
                        if (tiy >= Game.game_size_y || (tix >= 0 && tiy >= 0 && tix < Game.game_size_x && current_game.raw_game_array[tiy][tix])) {
                            collision = true;
                            break;
                        }
                    }
                }
                if (collision) break;
            }
            if (collision) break;
        }
        figure_y--;

        for (let ix = 0; ix < figure_size; ix++) {
            let firstPixel = false;
            for (let iy = figure_size-1; iy >= 0; iy--) {
                if (current_game.figure[iy][ix]) {
                    const tix = ix + current_game.figure_x;
                    const tiy = iy + figure_y;
                    if (tix >= 0 && tiy >= 0 && tix < Game.game_size_x && tiy < Game.game_size_y) {
                        if (!Game.game_array[tiy][tix].classList.contains("game-block-used")) {
                            Game.game_array[tiy][tix].style.backgroundColor = Consts.COLOR_GHOST;
                            Game.game_array[tiy][tix].classList.add("game-block-used");
                        }
                        if (!firstPixel) {
                            for (let iy2 = tiy+1; iy2 < Game.game_size_y; iy2++) {
                                if (!current_game.raw_game_array[iy2][tix]) {
                                    Game.game_array[iy2][tix].style.backgroundColor = '';
                                }
                            }
                            firstPixel = true;
                        }
                    }
                }
            }
        }
    }
}

function set_pixel(x, y, color) {
    current_game.raw_game_array[y][x] = color ?? "";
}

function get_pixel(x, y) {
    return current_game.raw_game_array[y][x];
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

    result.def_colors = figure.def_colors;
    return result;
}

function mirror_figure(figure, vertical=false) {
    let result = figure.map(row => [...row]);

    if (vertical) {
        result.reverse();
    } else {
        result = result.map(row => row.reverse());
    }

    result.def_colors = figure.def_colors;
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

    Game.addScore(1);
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

function select_figure(random_type) {
    const figures_set = current_game.figures;

    if (random_type == 0) {
        return figures_set[Utils.randomInt(0, figures_set.length - 1)];
    } else if (random_type == 4) {
        const collection = current_game.figures_mt[Utils.randomInt(0, current_game.figures_mt.length - 1)];
        return collection[Utils.randomInt(0, collection.length - 1)];
    }

    if (current_game.bag.length == 0) {
        current_game.bag = [];
        for (let i = 0; i < random_type; i++) {
            for (let i2 = 0; i2 < figures_set.length; i2++) {
                current_game.bag.push(figures_set[i2]);
            }
        }
    }

    return current_game.bag.splice(Utils.randomInt(0, current_game.bag.length - 1), 1)[0];
}

function select_color() {
    const colors_set = ConstData.colors_1;
    const index = Utils.randomInt(0, (colors_set.length / 2) - 1) * 2;
    if (Utils.randomInt(0, 1) == 0) {
        return [colors_set[index+1], colors_set[index]];
    }
    return [colors_set[index], colors_set[index+1]];
}

function dot_paint_figure(figure, colors, offset_pattern=0) {
    const figure_size = figure.length;
    const cloned_figure = structuredClone(figure);

    for (let iy = 0; iy < figure_size; iy++) {
        for (let ix = 0; ix < figure_size; ix++) {
            if (figure[iy][ix]) {
                const color_index = (ix + iy + offset_pattern) % 2;
                cloned_figure[iy][ix] = colors[color_index];
            }
        }
    }

    return cloned_figure;
}

function get_figure_dimensions(figure) {
    const figure_size = figure.length;
    
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (let iy = 0; iy < figure_size; iy++) {
        for (let ix = 0; ix < figure_size; ix++) {
            if (figure[iy][ix]) {
                if (ix < minX) minX = ix;
                if (iy < minY) minY = iy;
                if (ix > maxX) maxX = ix;
                if (iy > maxY) maxY = iy;
            }
        }
    }

    // offsetX, offsetY, sizeX, sizeY
    return [minX, minY, (maxX - minX) + 1, (maxY - minY) + 1];
}

function check_figure_collision(x, y, figure) {
    const figure_size = figure.length;
    for (let iy = 0; iy < figure_size; iy++) {
        for (let ix = 0; ix < figure_size; ix++) {
            if (figure[iy][ix]) {
                const checkX = ix + x;
                const checkY = iy + y;

                if (checkX >= 0 && checkY >= 0 && checkX < Game.game_size_x && checkY < Game.game_size_y) {
                    if (is_pixel(checkX, checkY)) return 1;
                } else if (checkX < 0 || checkX >= Game.game_size_x) {
                    return 2;
                } else if (checkY >= Game.game_size_y) {
                    return 3;
                }
            }
        }
    }

    return 0;
}

function gameover() {
    Effects.playSound("gameover");
    Game.gameover();
}

function weld_figure(reselect_figure_cb) {
    const figure = current_game.figure;
    const figure_size = figure.length;
    for (let iy = 0; iy < figure_size; iy++) {
        for (let ix = 0; ix < figure_size; ix++) {
            if (figure[iy][ix]) {
                const tiy = current_game.figure_y + iy;
                if (tiy < 0) {
                    gameover();
                    return;
                }
                set_pixel(current_game.figure_x + ix, tiy, figure[iy][ix]);
            }
        }
    }
    
    reselect_figure_cb();
    Effects.playSound("weld");
}

function fall_figure(reselect_figure_cb) {
    const collision = check_figure_collision(current_game.figure_x, current_game.figure_y + 1, current_game.figure);

    if (collision == 1) {
        let dimensions = get_figure_dimensions(current_game.figure);
        let px = current_game.figure_x + dimensions[0];
        let py = current_game.figure_y + dimensions[1];

        let check = true;
        for (let iy = py + 1; iy < Game.game_size_y; iy++) {
            if (!is_pixel(px, iy)) {
                check = false;
                break;
            }
        }
        if (check) {
            current_game.figure_penetrating = false;
        }
    }
    
    let weldFlag = false;
    if ((collision && !current_game.figure_penetrating) || collision == 3) {
        weldFlag = true;
    } else {
        current_game.figure_y++;
    }

    if (collision == 1) {
        current_game.figure_penetrating_disable_prepair = true;
    } else if (current_game.figure_penetrating_disable_prepair) {
        current_game.figure_penetrating = false;
    }

    if (weldFlag) {
        weld_figure(reselect_figure_cb);
    }
}

function action_rotate_figure() {
    let rotated_figure = rotate_figure(current_game.figure);
    if (!check_figure_collision(current_game.figure_x, current_game.figure_y, rotated_figure)) {
        current_game.figure = rotated_figure;
        return true;
    }
    return false;
}

function action_mirror_figure(vertical=false) {
    let mirrored_figure = mirror_figure(current_game.figure, vertical);
    if (!check_figure_collision(current_game.figure_x, current_game.figure_y, mirrored_figure)) {
        current_game.figure = mirrored_figure;
        return true;
    }
    return false;
}

function action_offset_figure(offsetX) {
    if (!check_figure_collision(current_game.figure_x + offsetX, current_game.figure_y, current_game.figure)) {
        current_game.figure_x += offsetX;
        return true;
    }
    return false;
}

export function start(figures, figures_mt, default_period=1000, period_level_div=1.05, random_type=1, ghost_type=2, withMirroring=false, show_next_figure_zone_size=0) {
    current_game = {};
    current_game.ghost_type = ghost_type;
    current_game.figures = figures ?? ConstData.figures_4;
    current_game.figures_mt = figures_mt ?? [ConstData.figures_4];
    current_game.figure_blinking_pattern_offset = 0;
    current_game.bag = [];

    current_game.raw_game_array = [];
    for (let iy = 0; iy < Game.game_size_y; iy++) {
        current_game.raw_game_array[iy] = [];
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            current_game.raw_game_array[iy][ix] = "";
        }
    }

    const raw_figure_select = () => {
        while (true) {
            let rotate = Utils.randomInt(0, 3);
            let def_colors = select_color();
            let figure = rotate_figure(dot_paint_figure(select_figure(random_type), def_colors), rotate);
            let dimensions = get_figure_dimensions(figure);
            if (dimensions[2] <= Game.game_size_x) {
                figure.def_colors = def_colors;
                return figure;
            }
        }
    }

    const update_next_figure_zone_size = (next_figure) => {
        if (show_next_figure_zone_size == 0) return;

        const dimensions = get_figure_dimensions(next_figure);

        const zone_x_max = Game.game_size_x + 1 + show_next_figure_zone_size;
        const zone_x = Game.game_size_x + 1;
        const zone_y = 0;

        const zone_offset_x = (show_next_figure_zone_size / 2) - (dimensions[2] / 2);
        const zone_offset_y = (show_next_figure_zone_size / 2) - (dimensions[3] / 2);

        for (let iy = 0; iy < show_next_figure_zone_size; iy++) {
            for (let ix = 0; ix < show_next_figure_zone_size; ix++) {
                const el = Game.game_array[zone_y + iy][zone_x + ix];
                el.style.backgroundColor = "";
                el.classList.remove("game-block-used");
            }
        }
        
        let zone_iy = zone_y + Math.floor(zone_offset_y);
        for (let iy = 0; iy < show_next_figure_zone_size; iy++) {
            let zone_ix = zone_x + Math.floor(zone_offset_x);
            for (let ix = 0; ix < show_next_figure_zone_size; ix++) {
                let el = null;
                if (zone_ix < zone_x_max && zone_ix < Game.game_size_y) el = Game.game_array[zone_iy][zone_ix];

                const iix = ix + dimensions[0];
                const iiy = iy + dimensions[1];
                if (el && ix < dimensions[2] && iy < dimensions[3] && next_figure[iiy][iix]) {
                    el.style.backgroundColor = next_figure[iiy][iix];
                    el.classList.add("game-block-used");
                }
                zone_ix++;
            }
            zone_iy++;
        }
    }

    current_game.next_figure = raw_figure_select();
    update_next_figure_zone_size(current_game.next_figure);
    
    const reselect_figure = () => {
        let dimensions = get_figure_dimensions(current_game.next_figure);
        current_game.figure_x = Utils.randomInt(0, Game.game_size_x - dimensions[2]) - dimensions[0];
        current_game.figure_y = 1 - dimensions[1] - dimensions[3];
        current_game.figure = current_game.next_figure;
        
        current_game.figure_penetrating = dimensions[2] == 1 && dimensions[3] == 1;
        current_game.figure_penetrating_disable_prepair = false;
        current_game.figure_blinking = current_game.figure_penetrating;

        current_game.next_figure = raw_figure_select();
        update_next_figure_zone_size(current_game.next_figure);
    };

    reselect_figure();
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
        if (burn_line_check()) {
            Effects.playSound("line_burn");
            div_timer_period();
        }

        fall_figure(reselect_figure);
        if (Game.game_buttons.down) {
            Effects.playSound("click");
        }

        print_game_array();
    };

    timerId = setInterval(timer_cb, current_period);

    function animTimerCb() {
        current_game.figure_blinking_pattern_offset = current_game.figure_blinking_pattern_offset + 1;
        print_game_array();
    }

    const animTimerInterval = 100;
    let animTimerId = setInterval(animTimerCb, animTimerInterval);

    let old_game_buttons = null;
    let left_press_ms = -1;
    let first_left_press_ms = -1;
    let right_press_ms = -1;
    let first_right_press_ms = -1;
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
            if (!current_game) return;
            if (!old_game_buttons) old_game_buttons = {...Game.game_buttons};

            const uptime_ms = performance.now();

            if (Game.game_buttons.down != old_game_buttons.down) {
                if (timer_restart()) timer_cb();
            }

            if (!Game.game_buttons.left) {
                left_press_ms = -1
                first_left_press_ms = -1;
            };
            if ((Game.game_buttons.left && !old_game_buttons.left) || (left_press_ms >= 0 && uptime_ms - first_left_press_ms >= Consts.AUTOPRESS_DELAY_MS && uptime_ms - left_press_ms >= Consts.AUTOPRESS_PERIOD_MS)) {
                if (first_left_press_ms < 0) first_left_press_ms = uptime_ms;
                left_press_ms = uptime_ms;

                if (action_offset_figure(-1)) {
                    Effects.playSound("click");
                    print_game_array();
                } else {
                    Effects.playSound("blocked");
                }
            }

            if (!Game.game_buttons.right) {
                right_press_ms = -1;
                first_right_press_ms = -1;
            }
            if ((Game.game_buttons.right && !old_game_buttons.right) || (right_press_ms >= 0 && uptime_ms - first_right_press_ms >= Consts.AUTOPRESS_DELAY_MS && uptime_ms - right_press_ms >= Consts.AUTOPRESS_PERIOD_MS)) {
                if (first_right_press_ms < 0) first_right_press_ms = uptime_ms;
                right_press_ms = uptime_ms;

                if (action_offset_figure(1)) {
                    Effects.playSound("click");
                    print_game_array();
                } else {
                    Effects.playSound("blocked");
                }
            }

            if ((Game.game_buttons.action1 && !old_game_buttons.action1) || (Game.game_buttons.up && !old_game_buttons.up)) {
                if (action_rotate_figure()) {
                    Effects.playSound("rotate");
                    print_game_array();
                } else {
                    Effects.playSound("blocked");
                }
            }

            if (withMirroring) {
                if (Game.game_buttons.action2 && !old_game_buttons.action2) {
                    if (action_mirror_figure(false)) {
                        Effects.playSound("rotate");
                        print_game_array();
                    } else {
                        Effects.playSound("blocked");
                    }
                }

                if (Game.game_buttons.action3 && !old_game_buttons.action3) {
                    if (action_mirror_figure(true)) {
                        Effects.playSound("rotate");
                        print_game_array();
                    } else {
                        Effects.playSound("blocked");
                    }
                }
            }
            
            old_game_buttons = {...Game.game_buttons};
        }
    };
}
