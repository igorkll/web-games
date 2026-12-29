
export const MAX_DELTA = 0.05;
export const BACKGROUD_OPACITY_DELAY = 500;
export const MENU_OPACITY_DELAY = 500;

export const DEF_SELECTED_BACKGROUND = 0;
export const DEF_SELECTED_MUSIC = 0;
export const DEF_SELECTED_RANDOM_TYPE = 1;
export const DEF_SELECTED_GHOST_TYPE = 3;
export const DEF_SELECTED_DIFCL_LEVEL = 2;
export const DEF_SELECTED_GAME_SIZE = 2;
export const DEF_SELECTED_MIRRORING_ENABLE = false;
export const DEF_SHOW_NEXT_FIGURE = true;

export const DEF_LEAKY_WALLS = true;
export const DEF_EAT_COUNT = 2;

export const DEF_MASTER_VOLUME = 0.7;
export const DEF_MUSIC_VOLUME = 0.3;
export const DEF_EFFECTS_VOLUME = 1;

export const MIN_GAME_TIMER_PERIOD = 10;

export const SPEED_UP_GAME_BOOST = 10;

export const AUTOPRESS_DELAY_MS = 500;
export const AUTOPRESS_PERIOD_MS = 100;

export const DIFCL_LEVELS = [
    {
        title: "E2",
        default_period: 1250,
        period_level_div: 1.01
    },
    {
        title: "E1",
        default_period: 1000,
        period_level_div: 1.02
    },
    {
        title: "D",
        default_period: 750,
        period_level_div: 1.05
    },
    {
        title: "H1",
        default_period: 500,
        period_level_div: 1.1
    },
    {
        title: "H2",
        default_period: 300,
        period_level_div: 1.25
    }
];

export const GAME_SIZES = [
    [10, 30],
    [10, 20],
    [15, 30],
    [20, 40],
    [8, 16],
    [4, 8]
];

export const COLOR_SHADOW = "#585858bd";
export const COLOR_GHOST = "#fffffff1";

export const FIGURES_SETS_DEFAULT_ENABLED = ["figures_4"];

export const GAMES_LIST = ["Falling Figures", "Long Worm"];
export const DEFAULT_GAME_ENABLED = 0;

export const SETTINGS_VERSION = 1;

export const SHOW_NEXT_FIGURE_ZONE_MAX = 7;
export const SHOW_NEXT_FIGURE_GAMES = [0];
