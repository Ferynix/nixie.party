let supply = document.querySelector(".supply");
let drop = document.querySelector(".drop");
let current = document.querySelector(".current");
let count = document.querySelector(".count");

let resistor = document.querySelector(".resistor");
let wattage = document.querySelector(".wattage");
let power = document.querySelector(".power");
let total = document.querySelector(".powsum");
let curreq = document.querySelector(".curreq");
let powreq = document.querySelector(".powreq");

let W_ratings = [0.125, 0.25, 0.5, 1, 2, 3, 4, 5];
let W_strings = ["1/8", "1/4", "1/2", 1, 2, 3, 4, 5];
let I_padding = 1.5;

function updateOutput() {
    let Vin = supply.value;
    let Vd = drop.value;
    let I = current.value / 1000;
    let t = count.value;

    let Vdiff = Vin - Vd;
    let R = Vdiff / I;
    let P = Vd * I;
    let Pt = P * t;

    let Pr = Vin * I;
    let sel = 0;
    W_ratings.forEach((v, i) => {
        if (Pr < v && sel == 0) {
            sel = W_strings[i];
        }
    });

    let It = I * t * I_padding * 1000;

    resistor.innerText = R > 0 ? Math.round(R) : "?";
    wattage.innerText = sel;
    power.innerText = Math.trunc(P * 1000) / 1000;
    total.innerText = Math.trunc(Pt * 1000) / 1000;
    curreq.innerText = Math.round(It);
    powreq.innerText = Math.round((It / 1000) * Vin);
}

updateOutput();

supply.addEventListener('input', () => updateOutput());
drop.addEventListener('input', () => updateOutput());
current.addEventListener('input', () => updateOutput());
count.addEventListener('input', () => updateOutput());