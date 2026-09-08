function hexToBase64(str) {
  return btoa(String.fromCharCode.apply(null,
    str.replace(/\r|\n/g, "").replace(/([\da-fA-F]{2}) ?/g, "0x$1 ").replace(/ +$/, "").split(" "))
  );
}

function base64ToHex(str) {
  for (var i = 0, bin = atob(str.replace(/[ \r\n]+$/, "")), hex = []; i < bin.length; ++i) {
    var tmp = bin.charCodeAt(i).toString(16);
    if (tmp.length === 1) tmp = "0" + tmp;
    hex[hex.length] = tmp;
  }
  return hex.join(" ");
}

function generateFiller(itemid) {
    let cut_id = Math.floor(itemid % 256).toString(16).toUpperCase().padStart(2, '0');
    let cut_id_2 = Math.floor(itemid / 256).toString(16).toUpperCase().padStart(2, '0');
    let cut_dmg = (0).toString(16).toUpperCase().padStart(2, '0');
    let cut_dmg_2 = (0).toString(16).toUpperCase().padStart(2, '0');
    let cut_mod = Math.floor(32 % 256).toString(16).toUpperCase().padStart(2, '0');
    let item_re = `${cut_id}${cut_id_2}${cut_dmg}${cut_dmg_2}${cut_mod}220000`;
    let base64String = hexToBase64(item_re);
    let filled = `			<data>
			${base64String}
			</data>\n`;
    return filled;
}

function runStackLoop() {
    let total = '';
    for (let i = 0; i < 3000; i++) {
        total += generateFiller(i);
    }
    return total;
}

let item = document.querySelector('.item');
let item_file = document.querySelector('.loader_checker');
let item_hex = document.querySelector('.item_hex');
let item_id = document.querySelector('.item_id');
let item_text = document.querySelector('.item_text');

let item_damage = document.querySelector('.item_damage');
let old_damage = document.querySelector('.old_damage');
let item_mod = document.querySelector('.item_mod');
let old_mod = document.querySelector('.old_mod');

let item_out = document.querySelector('.item_out');
let hex_out = document.querySelector('.hex_out');

let items = {};
fetch('./js/items.json').then(res => {
    res.json().then(data => {
        items = data;
        item_file.innerText = "Item File Loaded";
        update(item, true);
    });
})

function update(elm, adjust) {
    let data = elm.value;
    let hexString = base64ToHex(data);
    let raw = hexString.split(" ").join("");
    item_hex.value = raw.toUpperCase();

    let id_part = raw.substring(0, 2);
    let id_part_2 = raw.substring(2, 4);
    let item;
    if (Number('0x'+id_part_2) > 0) {
        item = Number('0x'+id_part_2+id_part);
    } else {
        item = Number('0x'+id_part);
    }
    if (adjust) {
        item_id.value = item;
    } else {
        item = item_id.value;
    }
    if (items.item_ids) {
        let valid = items.item_ids[`${item}`];
        item_text.value = valid ? valid : 'Unknown';
    }

    let damage_part = raw.substring(4, 6);
    let damage_part_2 = raw.substring(6, 8);
    let dmg = Number('0x'+damage_part_2);
    if (adjust) {
        item_damage.value = dmg;
    } else {
        dmg = item_damage.value;
    }
    old_damage.value = `${dmg}/256 - ${Math.round(dmg / 256 * 100)}% Broken`;
    let damage_ovr = item_damage.value.toString(16);

    let modifier = raw.substring(8, 10);
    let mod = Number('0x'+modifier);
    if (adjust) {
        item_mod.value = mod;
    } else {
        mod = item_mod.value;
    }

    // Reassemble Item

    let cut_id = Math.floor(item % 256).toString(16).toUpperCase().padStart(2, '0');
    let cut_id_2 = Math.floor(item / 256).toString(16).toUpperCase().padStart(2, '0');
    let cut_dmg = damage_part.toString(16).toUpperCase().padStart(2, '0');
    let cut_dmg_2 = Math.floor(dmg % 256).toString(16).toUpperCase().padStart(2, '0');
    let cut_mod = Math.floor(mod % 256).toString(16).toUpperCase().padStart(2, '0');
    let item_re = `${cut_id}${cut_id_2}${cut_dmg}${cut_dmg_2}${cut_mod}${raw.substring(10,20)}`;

    var base64String = hexToBase64(item_re);
    item_out.value = base64String;
    hex_out.value = item_re;
}

item.addEventListener('input', (elm) => {
    update(elm.target, true);
});

item_id.addEventListener('input', () => {
    update(item, false);
});
item_damage.addEventListener('input', () => {
    update(item, false);
});
item_mod.addEventListener('input', () => {
    update(item, false);
});