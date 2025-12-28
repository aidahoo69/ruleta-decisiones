const canvas = document.getElementById("ruleta");
const ctx = canvas.getContext("2d");
const addBtn = document.getElementById("add");
const spinBtn = document.getElementById("spin");
const resetBtn = document.getElementById("reset");
const input = document.getElementById("opcion");
const resultado = document.getElementById("resultado");
const sonido = document.getElementById("sonido");

// 🎰 Modales
const modalDelete = document.getElementById("modal-delete");
const deleteText = document.getElementById("delete-text");
const deleteConfirm = document.getElementById("delete-confirm");
const deleteCancel = document.getElementById("delete-cancel");

const modalEdit = document.getElementById("modal-edit");
const editInput = document.getElementById("edit-input");
const editConfirm = document.getElementById("edit-confirm");
const editCancel = document.getElementById("edit-cancel");

let opciones = [];
let angulo = 0;
let girando = false;
let indexActivo = null;
let clickTimeout;
let clickLargo = false;

// 🎨 Dibujar ruleta
function dibujarRuleta() {
    if (!opciones.length) return;

    const r = canvas.width / 2;
    const a = (2 * Math.PI) / opciones.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    opciones.forEach((txt, i) => {
        ctx.beginPath();
        ctx.moveTo(r, r);
        ctx.arc(r, r, r, a * i, a * (i + 1));
        ctx.fillStyle = `hsl(${i * 55},70%,45%)`;
        ctx.fill();

        ctx.save();
        ctx.translate(r, r);
        ctx.rotate(a * i + a / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#f5e6b8";
        ctx.font = "bold 14px Cinzel, serif";
        ctx.fillText(txt, r - 15, 5);
        ctx.restore();
    });
}

// ➕ Añadir
addBtn.onclick = () => {
    if (!input.value.trim()) return;
    opciones.push(input.value.trim());
    input.value = "";
    dibujarRuleta();
};

// 🎡 Girar
spinBtn.onclick = () => {
    if (opciones.length < 2 || girando) return;

    girando = true;
    sonido.currentTime = 0;
    sonido.play();

    const vueltas = Math.random() * 4 + 6;
    const destino = angulo + vueltas * 360;
    const inicio = angulo;
    const start = performance.now();
    const dur = 4500;

    function anim(t) {
        const p = Math.min((t - start) / dur, 1);
        angulo = inicio + (destino - inicio) * (1 - Math.pow(1 - p, 3));
        canvas.style.transform = `rotate(${angulo}deg)`;
        if (p < 1) requestAnimationFrame(anim);
        else {
            girando = false;
            sonido.pause();
            mostrarResultado();
        }
    }
    requestAnimationFrame(anim);
};

// 🎯 Resultado
function mostrarResultado() {
    const sector = 360 / opciones.length;
    const i = Math.floor(((360 - angulo % 360) % 360) / sector);
    resultado.textContent = `Resultado: ${opciones[i]}`;
    confeti();
    vibrar();
}

// 🖱️ Click corto / largo
canvas.onmousedown = e => {
    if (girando || !opciones.length) return;
    clickLargo = false;
    clickTimeout = setTimeout(() => {
        clickLargo = true;
        procesarClick(e, true);
    }, 600);
};

canvas.onmouseup = e => {
    clearTimeout(clickTimeout);
    if (!clickLargo) procesarClick(e, false);
};

function procesarClick(e, largo) {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    let ang = Math.atan2(y, x);
    if (ang < 0) ang += 2 * Math.PI;
    const i = Math.floor(ang / ((2 * Math.PI) / opciones.length));
    largo ? abrirEditar(i) : abrirEliminar(i);
}

// 🗑️ Eliminar
function abrirEliminar(i) {
    indexActivo = i;
    deleteText.textContent = `¿Eliminar "${opciones[i]}"?`;
    modalDelete.classList.remove("hidden");
}

deleteConfirm.onclick = () => {
    opciones.splice(indexActivo, 1);
    dibujarRuleta();
    cerrarEliminar();
};

deleteCancel.onclick = cerrarEliminar;

function cerrarEliminar() {
    modalDelete.classList.add("hidden");
    indexActivo = null;
}

// ✏️ Editar
function abrirEditar(i) {
    indexActivo = i;
    editInput.value = opciones[i];
    modalEdit.classList.remove("hidden");
    editInput.focus();
}

editConfirm.onclick = () => {
    if (editInput.value.trim()) {
        opciones[indexActivo] = editInput.value.trim();
        dibujarRuleta();
    }
    cerrarEditar();
};

editCancel.onclick = cerrarEditar;

function cerrarEditar() {
    modalEdit.classList.add("hidden");
    editInput.value = "";
    indexActivo = null;
}

// 🔄 Reset
resetBtn.onclick = () => {
    opciones = [];
    angulo = 0;
    canvas.style.transform = "rotate(0deg)";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    resultado.textContent = "";
};

// 🎉 Confeti
function confeti() {
    for (let i = 0; i < 80; i++) {
        const c = document.createElement("div");
        c.className = "confeti";
        c.style.left = Math.random() * 100 + "vw";
        c.style.animationDuration = 2 + Math.random() * 2 + "s";
        document.body.appendChild(c);
        setTimeout(() => c.remove(), 4000);
    }
}

// 📳 Vibración
function vibrar() {
    if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 200]);
}
