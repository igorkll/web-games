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
const COLLISION_ID = 5;

const super_eat_color2 = "#c100cf";
const worm_colors = [null, "#089700", "#fce300", "#cf1c00", "#7c00cf", "#00f7ff"];

const super_eat_add = 5;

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
            const id = current_game.raw_game_array[iy][ix];
            const el = Game.game_array[iy][ix];
            if (el.style.backgroundColor == "") {
                el.classList.remove("game-block-used");
                el.classList.remove("game-block-light");
            } else {
                el.classList.add("game-block-used");
                if (id == SUPER_EAT_ID) {
                    el.classList.add("game-block-light");
                }
            }
        }
    }
}

function spawn_eat(supereat=false) {
    let eat_id = supereat ? SUPER_EAT_ID : EAT_ID;

    let spawned = false;
    for (let i = 0; i < 100; i++) {
        let ix = Utils.randomInt(0, Game.game_size_x - 1);
        let iy = Utils.randomInt(0, Game.game_size_y - 1);
        
        if (current_game.raw_game_array[iy][ix] == EMPTY_ID) {
            current_game.raw_game_array[iy][ix] = eat_id;
            spawned = true;
            break;
        }
    }

    if (!spawned) {
        for (let iy = 0; iy < Game.game_size_y; iy++) {
            let multibreak = false;
            for (let ix = 0; ix < Game.game_size_x; ix++) {
                if (current_game.raw_game_array[iy][ix] == EMPTY_ID) {
                    current_game.raw_game_array[iy][ix] = eat_id;
                    multibreak = true;
                    break;
                }
            }
            if (multibreak) break;
        }
    }
}

function gameover() {
    print_game_array();
    Effects.playSound("gameover");
    Game.gameover();
}

function gamewin() {
    print_game_array();
    Effects.playSound("win");
    Game.gameover(true);
}

function addScore(score=1) {
    Game.addScore(score);
    Effects.playSound("line_burn");
}

function game_process(div_timer_period) {
    let head_pos_x;
    let head_pos_y;

    for (let iy = 0; iy < Game.game_size_y; iy++) {
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            const id = current_game.raw_game_array[iy][ix];
            
            if (id == HEAD_ID) {
                head_pos_x = ix;
                head_pos_y = iy;
                break;
            }
        }

        if (head_pos_x != null) break;
    }

    let new_head_pos_x = head_pos_x;
    let new_head_pos_y = head_pos_y;

    switch (current_game.direction) {
        case 0:
            new_head_pos_y--;
            break;

        case 1:
            new_head_pos_x++;
            break;

        case 2:
            new_head_pos_y++;
            break;

        case 3:
            new_head_pos_x--;
            break;
    }

    if (current_game.leaky_walls) {
        if (new_head_pos_x < 0) new_head_pos_x = Game.game_size_x - 1;
        else if (new_head_pos_x >= Game.game_size_x) new_head_pos_x = 0;

        if (new_head_pos_y < 0) new_head_pos_y = Game.game_size_y - 1;
        else if (new_head_pos_y >= Game.game_size_y) new_head_pos_y = 0;
    } else if (new_head_pos_x < 0 || new_head_pos_y < 0 || new_head_pos_x >= Game.game_size_x || new_head_pos_y >= Game.game_size_y) {
        gameover();
        return;
    }

    let spawn_eat_flag = false;

    switch (current_game.raw_game_array[new_head_pos_y][new_head_pos_x]) {
        case BODY_ID:
            if (current_game.worm_levels[new_head_pos_y][new_head_pos_x] > 1) {
                current_game.raw_game_array[new_head_pos_y][new_head_pos_x] = COLLISION_ID;
                print_game_array();
                gameover();
            }
            break;

        case EAT_ID:
            spawn_eat_flag = true;
            current_game.eated++;
            addScore();
            div_timer_period();
            break;

        case SUPER_EAT_ID:
            Game.game_array[new_head_pos_y][new_head_pos_x].classList.remove("game-block-light");
            current_game.current_super_eat_count--;
            current_game.eated += super_eat_add;
            addScore(super_eat_add);
            div_timer_period();
            break;
    }

    let len_added = false;
    if (current_game.eated > 0) {
        current_game.eated--;
        current_game.len++;
        len_added = true;
    }

    current_game.raw_game_array[head_pos_y][head_pos_x] = BODY_ID;
    current_game.worm_levels[head_pos_y][head_pos_x] = current_game.len;

    current_game.raw_game_array[new_head_pos_y][new_head_pos_x] = HEAD_ID;
    current_game.worm_levels[new_head_pos_y][new_head_pos_x] = 0;

    if (len_added) {
        current_game.worm_levels[head_pos_y][head_pos_x]--;
    } else {
        for (let iy = 0; iy < Game.game_size_y; iy++) {
            for (let ix = 0; ix < Game.game_size_x; ix++) {
                current_game.worm_levels[iy][ix]--;
                if (current_game.worm_levels[iy][ix] < 0) {
                    current_game.worm_levels[iy][ix] = 0;
                }

                if (current_game.worm_levels[iy][ix] == 0 && current_game.raw_game_array[iy][ix] == BODY_ID) {
                    current_game.raw_game_array[iy][ix] = EMPTY_ID;
                }
            }
        }
    }

    if (spawn_eat_flag) {
        spawn_eat();
    }

    let multibreak = false;
    for (let iy = 0; iy < Game.game_size_y; iy++) {
        for (let ix = 0; ix < Game.game_size_x; ix++) {
            const id = current_game.raw_game_array[iy][ix];

            if (id == EMPTY_ID || id == EAT_ID || id == SUPER_EAT_ID) {
                multibreak = true;
                break;
            }
        }
        if (multibreak) break;
    }
    if (!multibreak) gamewin();
}

function checkTwoDirsInvalid(val1, val2) {
    return (val1 == 0 && val2 == 2) ||
            (val1 == 1 && val2 == 3) ||
            (val1 == 2 && val2 == 0) ||
            (val1 == 3 && val2 == 1);
}

export function start(default_period=1000, period_level_div=1.05, eat_count=2, leaky_walls=false) {
    current_game = {};
    current_game.blinking_pattern_offset = 0;
    current_game.old_direction = 0;
    current_game.direction = 0;
    current_game.eated = 0;
    current_game.current_super_eat_count = 0;
    current_game.max_super_eat_count = 1;
    current_game.len = 3;
    current_game.leaky_walls = leaky_walls;
    current_game.spawn_super_eat = true;
    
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

    for (let i = 0; i < current_game.len; i++) {
        const iy = Math.floor(Game.game_size_y / 2) + i;
        const ix = Math.floor(Game.game_size_x / 2);
        current_game.raw_game_array[iy][ix] = i == 0 ? 2 : 1;
        if (i > 0) {
            current_game.worm_levels[iy][ix] = current_game.len - i;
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
        change_timer_period(current_period);
    };

    const div_timer_period = () => {
        current_period = current_period / period_level_div;
        if (current_period < Consts.MIN_GAME_TIMER_PERIOD) current_period = Consts.MIN_GAME_TIMER_PERIOD;
        timer_restart();
    };

    timer_cb = () => {
        if (checkTwoDirsInvalid(current_game.direction, current_game.old_direction)) {
            current_game.direction = current_game.old_direction;
        }

        if (current_game.spawn_super_eat) {
            if (current_game.current_super_eat_count < current_game.max_super_eat_count) {
                current_game.current_super_eat_count++;
                spawn_eat(true);
            }
            current_game.spawn_super_eat = false;
        }
        
        game_process(div_timer_period);
        print_game_array();

        current_game.old_direction = current_game.direction;
    };

    timerId = setInterval(timer_cb, current_period);

    function animTimerCb() {
        current_game.blinking_pattern_offset = current_game.blinking_pattern_offset + 1;
        print_game_array();
    }

    let super_eat_rnd = 60;
    function randomActionCb() {
        if (Utils.randomInt(0, super_eat_rnd - 1) == 0) {
            current_game.spawn_super_eat = true;
        }
    }

    const animTimerInterval = 100;
    let animTimerId = setInterval(animTimerCb, animTimerInterval);

    const randomActionInterval = 1000;
    let randomActionId = setInterval(randomActionCb, randomActionInterval);
    
    const sides = ["up", "right", "down", "left"];
    const uptimes = {};

    for (const key of sides) {
        uptimes[key] = [-1, -1];
    }

    let old_game_buttons = null;
    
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
            if (randomActionId) {
                clearInterval(randomActionId);
                randomActionId = null;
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
            if (randomActionId) {
                clearInterval(randomActionId);
                randomActionId = null;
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
            if (!randomActionId) {
                randomActionId = setInterval(randomActionCb, randomActionInterval);
            }
        },
        control_update: () => {
            if (!current_game) return;
            if (!old_game_buttons) old_game_buttons = {...Game.game_buttons};

            const uptime_ms = performance.now();

            let index = 0;
            for (const key of sides) {
                if (!Game.game_buttons[key]) {
                    uptimes[key][0] = -1;
                    uptimes[key][1] = -1;
                }

                let forceMode = uptimes[key][1] >= 0 && uptime_ms - uptimes[key][0] >= Consts.AUTOPRESS_DELAY_MS && uptime_ms - uptimes[key][1] >= Consts.AUTOPRESS_PERIOD_MS;

                if (((Game.game_buttons[key] && !old_game_buttons[key]) || forceMode) && !checkTwoDirsInvalid(current_game.direction, index)) {
                    if (forceMode) timer_restart();
                    if (uptimes[key][0] < 0) uptimes[key][0] = uptime_ms;
                    uptimes[key][1] = uptime_ms;
                    Effects.playSound("click");
                    current_game.direction = index;
                    if (forceMode) timer_cb();
                }

                index++;
            }

            old_game_buttons = {...Game.game_buttons};
        }
    };
}
