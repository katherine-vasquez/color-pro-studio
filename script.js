// =======================
// DOM ELEMENTS
// =======================
const generateBtn = document.getElementById("generateBtn");
const paletteSize = document.getElementById("paletteSize");
const paletteContainer = document.getElementById("paletteContainer");
const toast = document.getElementById("toast");
const colorFormat = document.getElementById("colorFormat");
const copyPaletteBtn = document.getElementById("copyPaletteBtn");
const downloadImageBtn = document.getElementById("downloadImageBtn");
const downloadTxtBtn = document.getElementById("downloadTxtBtn");
const downloadCssBtn = document.getElementById("downloadCssBtn");

colorFormat.value = localStorage.getItem("format") || "hex";

let currentPalette = [];

// =======================
// GENERATE HSL COLOR
// =======================
function generateHslColor() {
    const h = Math.floor(Math.random() * 360);
    const s = Math.floor(Math.random() * 100);
    const l = Math.floor(Math.random() * 100);

    return `hsl(${h}, ${s}%, ${l}%)`;
}

// =======================
// HSL → HEX
// =======================
function hslToHex(hsl) {
    const result = hsl.match(/\d+/g);
    let h = result[0] / 360;
    let s = result[1] / 100;
    let l = result[2] / 100;

    let r, g, b;

    if (s === 0) {
        r = g = b = l;
    } else {
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };

        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;

        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }

    const toHex = (x) => {
        const hex = Math.round(x * 255).toString(16);
        return hex.length === 1 ? "0" + hex : hex;
    };

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// =======================
// CREATE COLOR BLOCK
// =======================
function createColorDiv(colorObj, format) {

    const color = format === "hsl" ? colorObj.hsl : colorObj.hex;

    const colorDiv = document.createElement("div");
    colorDiv.style.backgroundColor = colorObj.hex;

    const lockBtn = document.createElement("button");
    lockBtn.textContent = colorObj.locked ? "🔒" : "🔓";
    lockBtn.classList.add("lock-btn");

    lockBtn.addEventListener("click", function (e) {
    e.stopPropagation();

    colorObj.locked = !colorObj.locked;

    renderPalette(colorFormat.value);
});


    const label = document.createElement("span");
    label.classList.add("color-label");

    // store both formats
    label.dataset.hex = colorObj.hex;
    label.dataset.hsl = colorObj.hsl;

    label.textContent = color;

    colorDiv.appendChild(label);

    colorDiv.appendChild(lockBtn);

    colorDiv.addEventListener("click", function () {
        navigator.clipboard.writeText(color);
        showToast("Copied: " + color);
    });

    return colorDiv;
}

// =======================
// TOAST
// =======================
function showToast(message) {
    toast.textContent = message;
    toast.style.opacity = "1";

    setTimeout(() => {
        toast.style.opacity = "0";
    }, 1500);
}

// =======================
// GENERATE PALETTE
// =======================
generateBtn.addEventListener("click", function () {

    const size = paletteSize.value;
    const format = colorFormat.value;

    const newPalette = [];

for (let i = 0; i < size; i++) {

    // keep locked colors
    if (currentPalette[i] && currentPalette[i].locked) {
        newPalette[i] = currentPalette[i];
        continue;
    }

    const hsl = generateHslColor();
    const hex = hslToHex(hsl);

   newPalette[i] = newPalette[i] || {
    hex: hex,
    hsl: hsl,
    locked: false
    };
}

currentPalette = newPalette;

    renderPalette(format);
    addToHistory();
    savePalette();
});

// =======================
// RENDER PALETTE
// =======================
function renderPalette(format) {

    paletteContainer.innerHTML = "";

    currentPalette.forEach(colorObj => {
        const colorDiv = createColorDiv(colorObj, format);
        paletteContainer.appendChild(colorDiv);
    });
}

// =======================
// COPY FULL PALETTE
// =======================
copyPaletteBtn.addEventListener("click", () => {

    if (!currentPalette.length) {
        showToast("Generate a palette first");
        return;
    }

    const format = colorFormat.value;

    const colors = currentPalette.map(colorObj => {
        return format === "hsl" ? colorObj.hsl : colorObj.hex;
    });

    const text = colors.join(", ");

    navigator.clipboard.writeText(text);

    showToast("Palette copied 🎨");
});

// =======================
// DOWNLOAD AS IMAGE
// =======================
downloadImageBtn.addEventListener("click", () => {

    if (!currentPalette.length) {
        showToast("Generate a palette first");
        return;
    }

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const width = 1000;
    const height = 300;

    canvas.width = width;
    canvas.height = height;

    const blockWidth = width / currentPalette.length;

    currentPalette.forEach((colorObj, i) => {
        ctx.fillStyle = colorObj.hex;
        ctx.fillRect(i * blockWidth, 0, blockWidth, height);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";

        const format = colorFormat.value === "hsl" ? colorObj.hsl : colorObj.hex;

        ctx.fillText(
            format,
            i * blockWidth + blockWidth / 2,
            height - 20
        );
    });

    ctx.fillStyle = "#000";
    ctx.font = "bold 20px Arial";
    ctx.fillText("Color Pro Studio", width / 2, 30);

    const link = document.createElement("a");
    link.download = "color-pro-studio.png";
    link.href = canvas.toDataURL();
    link.click();

    showToast("Image downloaded");
});

// =======================
// DOWNLOAD AS TXT
// =======================
downloadTxtBtn.addEventListener("click", () => {

    if (!currentPalette.length) {
        showToast("Generate a palette first");
        return;
    }

    const format = colorFormat.value;

    const content = currentPalette.map(colorObj => {
        return format === "hsl" ? colorObj.hsl : colorObj.hex;
    }).join("\n");

    const blob = new Blob([content], { type: "text/plain" });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "palette.txt";
    link.click();

    showToast("TXT file downloaded");
});

// =======================
// DOWNLOAD AS CSS
// =======================
downloadCssBtn.addEventListener("click", () => {

    if (!currentPalette.length) {
        showToast("Generate a palette first");
        return;
    }

    let css = ":root {\n";

    currentPalette.forEach((colorObj, i) => {
        css += `  --color-${i + 1}: ${colorObj.hex};\n`;
    });

    css += "}";

    const blob = new Blob([css], { type: "text/css" });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "palette.css";
    link.click();

    showToast("CSS file downloaded");
});

function renderHistory() {
    const historyContainer = document.getElementById("historyContainer");

let history = JSON.parse(localStorage.getItem("paletteHistory")) || [];

// skip invalid entries
    history = history.filter(p =>
        p && p.colors && p.colors.length
    );

    historyContainer.innerHTML = "";

    // empty state
if (history.length === 0) {
    historyContainer.innerHTML = `
        <div class="empty-history">
            🎨 No palettes yet
        </div>
    `;
    return;
}

    history.forEach((palette, index) => {

        const card = document.createElement("div");
        card.classList.add("history-card");

        // favorite button
        
        const favBtn = document.createElement("button");
        favBtn.classList.add("fav-btn");
        favBtn.innerText = palette.favorite ? "⭐" : "☆";

        favBtn.addEventListener("click", (e) => {
            e.stopPropagation();

            const history = JSON.parse(localStorage.getItem("paletteHistory")) || [];

            history[index].favorite = !history[index].favorite;

            localStorage.setItem("paletteHistory", JSON.stringify(history));

            renderHistory();
        });

        // delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.classList.add("delete-btn");
        deleteBtn.innerText = "🗑️";

        deleteBtn.addEventListener("click", (e) => {
            e.stopPropagation();

            const history = JSON.parse(localStorage.getItem("paletteHistory")) || [];

            history.splice(index, 1);

            localStorage.setItem("paletteHistory", JSON.stringify(history));

            renderHistory();
        });



        // palette colors
        (palette.colors || []).forEach(color => {
            const colorDiv = document.createElement("div");
            colorDiv.classList.add("history-color");
            colorDiv.style.backgroundColor = color.hex;
            card.appendChild(colorDiv);
        });

// use button
const useBtn = document.createElement("button");
useBtn.classList.add("use-btn");
useBtn.innerText = "Use";

useBtn.addEventListener("click", (e) => {
    e.stopPropagation();

    currentPalette = JSON.parse(JSON.stringify(palette.colors));
    renderPalette(colorFormat.value);
});

        // add the buttons to the card

        card.appendChild(useBtn);
        card.appendChild(favBtn);
        card.appendChild(deleteBtn);

        card.addEventListener("click", () => {
            currentPalette = JSON.parse(JSON.stringify(palette.colors));
            renderPalette(colorFormat.value);
        });

        historyContainer.appendChild(card);
    });
}

// =======================
// FORMAT CHANGE
// =======================
colorFormat.addEventListener("change", function () {
    renderPalette(colorFormat.value);
    localStorage.setItem("format", colorFormat.value);
});

// =======================
// LOCALSTORAGE
// =======================

function addToHistory() {

    let history = JSON.parse(localStorage.getItem("paletteHistory")) || [];

    const newPalette = {
        colors: JSON.parse(JSON.stringify(currentPalette)),
        favorite: false
    };

    history.unshift(newPalette);

    // keep the last 8
    history = history.slice(0, 8);

    localStorage.setItem("paletteHistory", JSON.stringify(history));

    renderHistory();
}

function loadPalette() {
    const data = localStorage.getItem("palette");

    if (data) {
        currentPalette = JSON.parse(data);
        renderPalette(colorFormat.value);
    } else {
        currentPalette = [];
    }
}

// run on startup
loadPalette();

renderHistory();

function savePalette() {
    localStorage.setItem("palette", JSON.stringify(currentPalette));
}
