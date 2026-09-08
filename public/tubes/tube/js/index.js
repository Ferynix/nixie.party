let tube_data = {};

let db_status = document.querySelector(".db_status");
let tube_title = document.querySelector(".tube_title");
let tube_sub = document.querySelector(".tube_sub");
let tube_type = document.querySelector(".tube_type");
let tube_orig = document.querySelector(".tube_orig");
let tube_maker = document.querySelector(".tube_maker");
let tube_desc = document.querySelector(".tube_desc");

fetch('../tube_data/tubes.json').then(res => {
    res.json().then(data => {
        tube_data = data;
        db_status.style.display = 'none';
        let URL_params = new URLSearchParams(window.location.search);
        let tube_select = URL_params.get('id');
        let tube = tube_data.tubes[tube_select];
        tube_title.innerText = tube_select;
        tube_title.style.display = '';
        if (tube.alias) {
            tube_sub.style.display = '';
            tube_sub.innerText = `(${tube.alias.join(",")})`;
        }
        if (tube.type) {
            let type_text = "";
            if (tube.fill) {
                switch (tube.fill) {
                    case "lp-neon":
                        type_text += "Low-Pressure Neon\n";
                    break;
                    case "lp-neon-pen":
                        type_text += "Low-Pressure Neon Penning Mix\n";
                    break;
                    case "lp-argon":
                        type_text += "Low-Pressure Argon\n";
                    break;
                    case "lp-argon-pen":
                        type_text += "Low-Pressure Argon Penning Mix\n";
                    break;
                }
            }
            let view = tube.tube_params.view;
            if (view == "top") {
                type_text += "Topview ";
            } else if (view == "side") {
                type_text += "Sideview ";
            }
            switch (tube.type) {
                case "nixie":
                    type_text += "Nixie Tube";
                    break;
                case "indicator":
                    type_text += "Indicator";
                    break;
                case "trigger":
                    type_text += "Trigger Tube";
                    break;
                case "bargraph":
                    type_text += "Bargraph Tube";
                    break;
                case "regulator":
                    type_text += "Voltage Regulator";
                    break;
                case "arrestor":
                    type_text += "Plasma Arrestor";
                    break;
            }
            tube_type.innerText = type_text;
            tube_type.style.display = '';
        }
        if (tube.origin) {
            tube_orig.innerText = `Origin: ${tube.origin.join(", ")}`;
            tube_orig.style.display = '';
        }
        if (tube.manufacturer) {
            tube_maker.innerText = `Produced by ${tube.manufacturer.join(", ")}`;
            tube_maker.style.display = '';
        }
        if (tube.description) {
            tube_desc.style.display = '';
            tube_desc.innerText = tube.description;
        }
    });
});