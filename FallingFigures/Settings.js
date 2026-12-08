import * as Main from './Main.js';



document.getElementById("goto-settings").addEventListener("click", () => {
    Main.selectScene("scene-settings");
});

document.getElementById("settings-done").addEventListener("click", () => {
    Main.selectScene("scene-main");
});
