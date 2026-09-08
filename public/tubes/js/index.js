let tube_data = {};
let tube_entries = [];
let tube_count = 0;
let on_mobile = false;

let db_status = document.querySelector(".db_status");
let search_bar = document.querySelector(".search");
let outputs_table = document.querySelector(".outputs_table");

// https://github.com/gustf/js-levenshtein/blob/master/index.js

function _min(d0, d1, d2, bx, ay) {
    return d0 < d1 || d2 < d1
        ? d0 > d2
            ? d2 + 1
            : d0 + 1
        : bx === ay
            ? d1
            : d1 + 1;
}

function leven(a, b) {
    if (a === b) { return 0; }
    if (a.length > b.length) {
        var tmp = a;
        a = b;
        b = tmp;
    }
    var la = a.length;
    var lb = b.length;
    while (la > 0 && (a.charCodeAt(la - 1) === b.charCodeAt(lb - 1))) {
        la--;
        lb--;
    }
    var offset = 0;
    while (offset < la && (a.charCodeAt(offset) === b.charCodeAt(offset))) { offset++; }
    la -= offset;
    lb -= offset;
    if (la === 0 || lb < 3) { return lb; }
    var x = 0;
    var y;
    var d0;
    var d1;
    var d2;
    var d3;
    var dd;
    var dy;
    var ay;
    var bx0;
    var bx1;
    var bx2;
    var bx3;
    var vector = [];
    for (y = 0; y < la; y++) {
        vector.push(y + 1);
        vector.push(a.charCodeAt(offset + y));
    }
    var len = vector.length - 1;
    for (; x < lb - 3;) {
        bx0 = b.charCodeAt(offset + (d0 = x));
        bx1 = b.charCodeAt(offset + (d1 = x + 1));
        bx2 = b.charCodeAt(offset + (d2 = x + 2));
        bx3 = b.charCodeAt(offset + (d3 = x + 3));
        dd = (x += 4);
        for (y = 0; y < len; y += 2) {
            dy = vector[y];
            ay = vector[y + 1];
            d0 = _min(dy, d0, d1, bx0, ay);
            d1 = _min(d0, d1, d2, bx1, ay);
            d2 = _min(d1, d2, d3, bx2, ay);
            dd = _min(d2, d3, dd, bx3, ay);
            vector[y] = dd;
            d3 = d2;
            d2 = d1;
            d1 = d0;
            d0 = dy;
        }
    }
    for (; x < lb;) {
        bx0 = b.charCodeAt(offset + (d0 = x));
        dd = ++x;
        for (y = 0; y < len; y += 2) {
            dy = vector[y];
            vector[y] = dd = _min(dy, d0, dd, bx0, vector[y + 1]);
            d0 = dy;
        }
    }
    return dd;
}

fetch('./tube_data/tubes.json').then(res => {
    res.json().then(data => {
        tube_data = data;
        tube_entries = Object.entries(tube_data.tubes);
        tube_count = Object.entries(data.tubes).length;
        db_status.innerText = "DB Loaded - " + tube_count + " Tubes";
        search_bar.disabled = false;
        if (search_bar.value.length > 0) {
            let list = search(search_bar.value);
            buildTable(list);
        }
    });
});

search_bar.addEventListener("input", (el) => {
    console.clear();
    let list = search(el.target.value);
    buildTable(list);
});

function search(input) {
    let tubes = tube_data.tubes;
    let exact_match = {};
    let results = [];
    for (let i = 0; i < tube_entries.length; i++) {
        let tube = tube_entries[i];
        let tube_name = tube[0];
        let tube_data = tube[1];
        let comp = leven(input.toLowerCase(), tube_name.toLowerCase());
        if (comp <= 2) {
            if (comp == 0) {
                exact_match = tube;
            } else {
                results.push(tube);
            }
        }
    }
    return {
        exact: exact_match,
        results: results
    }
}

function createRow(elements) {
    return `
<tr>
${elements}
</tr>
    `;
}

function createSection(tube) {
    let tube_name = tube[0];
    let tube_data = tube[1];
    let type_text = "";
    if (tube_data.type) {
        if (tube_data.fill) {
            switch (tube_data.fill) {
                case "lp-neon":
                    type_text += "Neon Filled<br>";
                break;
                case "lp-neon-pen":
                    type_text += "Neon Penning Filled<br>";
                break;
                case "lp-argon":
                    type_text += "Argon Filled<br>";
                break;
                case "lp-argon-pen":
                    type_text += "Argon Penning Filled<br>";
                break;
            }
        }
        let view = tube_data.tube_params.view;
        if (view == "top") {
            type_text += "Topview ";
        } else if (view == "side") {
            type_text += "Sideview ";
        }
        switch (tube_data.type) {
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
    }
    if (Object.keys(tube_data).length > 0) {
        return `
<th>
<a href="./tube/?id=${tube_name}">
<span class="tube_title">${tube_name}</span>
<span class="tube_sub">${tube_data.alias ? `(${tube_data.alias[0]})` : ''}</span><br>
<span class="tube_type">${type_text}</span>
</a>
</th>
        `;
    } else return '';
}

function buildTable(list) {
    outputs_table.innerHTML = "";
    let width = 3;
    if (on_mobile) {
        width = 2;
    }
    let len = list.results.length;
    let height = Math.ceil(len / width);

    let curSet = "";
    let curRow = 0;
    let curColumn = 0;
    if (list.exact.length > 0) {
        curSet += createSection(list.exact);
        curRow++;
    }
    if (list.results.length > 0) {
        for (let l = 0; l < len; l++) {
            if (curRow < width) {
                curSet += createSection(list.results[l]);
                curRow++;
            }
            if (curRow == width || l == (len - 1)) {
                outputs_table.innerHTML += createRow(curSet);
                curSet = "";
                curRow = 0;
                curColumn++;
            }
        }
    } else {
        if (curSet.length > 0) {
            outputs_table.innerHTML += createRow(curSet);
        }
    }
}

if (mobile()) on_mobile = true;