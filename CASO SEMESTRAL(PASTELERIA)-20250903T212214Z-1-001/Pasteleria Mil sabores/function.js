
const formRegister = document.getElementById('formRegister');
const formLogin = document.getElementById('formLogin');
const LS_USERS_KEY = 'milSabores_users_v1';


const readUsers = () => JSON.parse(localStorage.getItem(LS_USERS_KEY)) || {};
const writeUsers = users => localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));

const bufToHex = buffer => Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2,'0')).join('');
const hashPassword = async pass => bufToHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pass)));
const isValidEmail = email => /\S+@\S+\.\S+/.test(email);
const showMsg = (el, msg, isError) => {
    el.style.display = "block";
    el.style.background = isError ? "rgba(255,100,100,0.1)" : "rgba(139,69,19,0.1)";
    el.style.color = isError ? "#b00020" : "var(--accent-choc)";
    el.textContent = msg;
};

formRegister?.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = document.getElementById('registerMessage');
    msg.style.display = "none";

    const name = document.getElementById('r-name').value.trim();
    const age = parseInt(document.getElementById('r-age').value,10);
    const email = document.getElementById('r-email').value.trim().toLowerCase();
    const pass = document.getElementById('r-pass').value;
    const pass2 = document.getElementById('r-pass2').value;
    const promo = document.getElementById('r-code').value.trim().toUpperCase();

    if(!name || !email || !pass || !pass2 || isNaN(age)) return showMsg(msg,"Completa todos los campos",true);
    if(!isValidEmail(email)) return showMsg(msg,"Correo inválido",true);
    if(pass !== pass2) return showMsg(msg,"Las contraseñas no coinciden",true);

    const users = readUsers();
    if(users[email]) return showMsg(msg,"Ese correo ya está registrado",true);

    const hashed = await hashPassword(pass);
    const discounts = [];
    if(age >= 50) discounts.push({type:"Edad >=50", value:"50%"});
    if(promo === "FELICES50") discounts.push({type:"Código FELICES50", value:"10%"});
    if(email.endsWith("@duoc.cl")) discounts.push({type:"Correo Duoc", value:"Torta gratis cumpleaños"});

    users[email] = {name, age, email, passHash: hashed, discounts};
    writeUsers(users);

    showMsg(msg,"Registro exitoso ✔ Serás redirigido al login...",false);
    setTimeout(() => window.location.href="login.html", 1500);
});

formLogin?.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = document.getElementById('loginMessage');
    msg.style.display="none";

    const email = document.getElementById('l-email').value.trim().toLowerCase();
    const pass = document.getElementById('l-pass').value;
    const user = readUsers()[email];

    if(!user) return showMsg(msg,"Usuario no encontrado",true);
    if(await hashPassword(pass) !== user.passHash) return showMsg(msg,"Contraseña incorrecta",true);

    sessionStorage.setItem("milSabores_session", JSON.stringify({email, user: user.name, at: new Date().toISOString()}));
    showMsg(msg, `Bienvenido/a ${user.name} 🎂`, false);

    setTimeout(() => window.location.href="index.html", 1500);
});
const btnCatalogo = document.getElementById('btnCatalogo');
const catalogo = document.getElementById('catalogo');

btnCatalogo.addEventListener('click', function (e) {
    e.preventDefault();
    catalogo.classList.toggle('oculto');
    catalogo.scrollIntoView({ behavior: 'smooth' });
});
