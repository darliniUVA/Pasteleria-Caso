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
    const age = parseInt (document.getElementById('r-age').value,10);
    const email = document.getElementById('r-email').value.trim().toLowerCase();
    const pass = document.getElementById('r-pass').value;
    const pass2 = document.getElementById('r-pass2').value;
    const promo = document.getElementById('r-code').value.trim().toUpperCase();

   if(!name || name.length < 3){
        return showMsg(msg,"debe tener al menos 3 caracteres",true);
    }

    if(isNaN(age) || age < 18){
        return showMsg(msg,"debe ser mayor de edad",true);
    }

    if(!email){ 
        return showMsg(msg,"El correo es obligatorio",true);
    }
    if(!isValidEmail(email)){
        return showMsg(msg,"Formato de correo inválido (ejemplo: usuario@dominio.com)",true);
    }

    if(!pass){
        return showMsg(msg,"La contraseña es obligatoria",true);
    }
    if(pass.length < 6){
        return showMsg(msg,"La contraseña debe tener al menos 6 caracteres",true);
    }

    if(pass !== pass2){
        return showMsg(msg,"Las contraseñas no coinciden",true);
    }
    const users = readUsers();
    if (users[email]) 
        return 
    showMsg (msg,"Ese correo ya está registrado",true);

    const discounts = [];

    if(age >= 50){
        discounts.push({type:"Edad >= 50 años", value:"50% de descuento"});
        }
    if(promo.toUpperCase() === "FELICES50"){
        discounts.push({type:"Código promocional FELICES50", value:"10% de descuento"});
        }
    if(email.endsWith("@duoc.cl")){
        discounts.push({type:"Correo institucional Duoc", value:"Torta gratis en tu cumpleaños"});
        }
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
    if(!user) 
        return showMsg(msg,"Usuario no encontrado",true);
    if(await hashPassword(pass) !== user.passHash) 
        return showMsg(msg,"Contraseña incorrecta",true);

    sessionStorage.setItem("milSabores_session",
         JSON.stringify({email, user: user.name, at: new Date().toISOString()}));
         
         showMsg(msg, `Bienvenido/a ${user.name} 🎂`, false);

    setTimeout(() => window.location.href="index.html", 1500);
});

const perfilInfo = document.getElementById('perfilInfo');
if(perfilInfo){
  const sesion = JSON.parse(sessionStorage.getItem("milSabores_session") || "{}");
  if(sesion.name){
    perfilInfo.textContent = `Hola ${sesion.name} 👋 - correo: ${sesion.email}`;
  } else {
    perfilInfo.textContent = "No has iniciado sesión.";
  }
}
    const priceFilter = document.getElementById('priceFilter');
    if(priceFilter){
        priceFilter.addEventListener('change', filtrarCatalogo);
    }
    function filtrarCatalogo(){
        const texto = searchInput.value.toLowerCase();
        const categoria = categoryFilter.value;
        const rango = priceFilter ? priceFilter.value : "all";
        cards.forEach(card=>{
        const nombre = card.dataset.name.toLowerCase();
        const cat = card.dataset.category;
        const precio = parseInt(card.dataset.price);
        const coincideTexto = nombre.includes(texto);
        const coincideCategoria = (categoria==="all" || categoria===cat);
        let coincidePrecio = true;
        if(rango==="low") coincidePrecio = precio < 20000;
        if(rango==="mid") coincidePrecio = precio >=20000 && precio <=50000;
        if(rango==="high") coincidePrecio = precio > 50000;
        card.style.display = (coincideTexto && coincideCategoria && coincidePrecio) ? "block" : "none";
  });
}
const trackBtn = document.getElementById('trackBtn');
if(trackBtn){
  trackBtn.addEventListener('click', ()=>{
    const input = document.getElementById('orderInput').value;
    const status = document.getElementById('orderStatus');
    if(input==="123"){
      status.textContent = "Tu pedido #123 está en camino 🚚";
    } else {
      status.textContent = "Pedido no encontrado ❌";
    }
  });
}