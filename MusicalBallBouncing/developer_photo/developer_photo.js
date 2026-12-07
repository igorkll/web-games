const show_after = 100;
const hide_after = 3000;
const hide_bg_after = 1000;
const remove_after = 1000;

export function show() {
    const developer_photo = document.createElement("div");
    developer_photo.classList.add("developer_photo");

    const developer_photo_main = document.createElement("div");
    developer_photo_main.classList.add("developer_photo-main");
    developer_photo.appendChild(developer_photo_main);

    const img_obj = document.createElement("img");
    img_obj.src = "developer_photo/developer_photo.jpg";
    developer_photo_main.appendChild(img_obj);

    const actions = [
        [show_after, () => developer_photo_main.classList.add("developer_photo-main-en")],
        [hide_after, () => developer_photo_main.classList.remove("developer_photo-main-en")],
        [hide_bg_after, () => developer_photo.classList.add("developer_photo-hide")],
        [remove_after, () => developer_photo.remove()],
    ];

    let action_index = 0;

    const timer_cb = () => {
        const user_cb = actions[action_index][1];
        user_cb();
        action_index++;
        if (action_index < actions.length) setTimeout(timer_cb, actions[action_index][0]);
    };

    setTimeout(timer_cb, actions[action_index][0]);

    document.body.appendChild(developer_photo);
}

show();
