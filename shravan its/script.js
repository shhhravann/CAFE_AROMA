const $  = (q,root=document)=>root.querySelector(q);
const $$ = (q,root=document)=>[...root.querySelectorAll(q)];
const fmtINR = n => Number(n).toLocaleString('en-IN');

const menuToggle = $('#menuToggle');
const navLinks   = $('#navLinks');
menuToggle.addEventListener('click', () => navLinks.classList.toggle('show'));

const toastEl = $('#toast');
let toastTimer;
function toast(msg){
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> toastEl.hidden = true, 2000);
}

const cart = [];
function renderCart(){
  const list = $('#cartItems');
  const totalEl = $('#cartTotal');
  list.innerHTML = '';

  let total = 0;
  cart.forEach((it, i) => {
    total += it.price * it.qty;
    const li = document.createElement('li');
    li.className = 'cart-item';
    li.innerHTML = `
      <span>${it.name}</span>
      <span>₹ ${fmtINR(it.price)}</span>
      <div class="qty">
        <button data-i="${i}" data-act="dec">–</button>
        <span>${it.qty}</span>
        <button data-i="${i}" data-act="inc">+</button>
      </div>
      <button class="btn ghost sm" data-i="${i}" data-act="del">Remove</button>
    `;
    list.appendChild(li);
  });
  totalEl.textContent = fmtINR(total);
}
function addToCart(name, price){
  const idx = cart.findIndex(i => i.name === name);
  if(idx >= 0) cart[idx].qty += 1;
  else cart.push({name, price: Number(price), qty: 1});
  renderCart();
  toast('Added to cart');
}
document.addEventListener('click', (e)=>{
  const addBtn = e.target.closest('.add-btn');
  if(addBtn){
    addToCart(addBtn.dataset.name, addBtn.dataset.price);
  }
});
$('#cartItems').addEventListener('click', (e)=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  const i = Number(btn.dataset.i);
  const act = btn.dataset.act;
  if(act === 'inc') cart[i].qty += 1;
  if(act === 'dec') cart[i].qty = Math.max(1, cart[i].qty - 1);
  if(act === 'del') cart.splice(i,1);
  renderCart();
});
$('#clearCart').addEventListener('click', ()=>{ cart.length = 0; renderCart(); });

$('#checkoutForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  if(cart.length === 0){ toast('Your cart is empty'); return; }
  const orderId = 'ORD' + Math.floor(100000 + Math.random()*900000);
  toast(`Order placed! #${orderId}`);
  cart.length = 0; renderCart();
  e.target.reset();
});

$('#contactForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  toast('Thanks! We will get back to you soon.');
  e.target.reset();
});

const modalBackdrop = $('#modalBackdrop');
const loginModal  = $('#loginModal');
const signupModal = $('#signupModal');
const loginBtn  = $('#loginBtn');
const signupBtn = $('#signupBtn');
const logoutBtn = $('#logoutBtn');
const greeting  = $('#greeting');

function openModal(dialog){
  modalBackdrop.hidden = false;
  dialog.showModal();
}
function closeModals(){
  modalBackdrop.hidden = true;
  loginModal.close(); signupModal.close();
}
modalBackdrop.addEventListener('click', closeModals);
$$('.modal .close').forEach(b=> b.addEventListener('click', closeModals));

loginBtn.addEventListener('click', ()=> openModal(loginModal));
signupBtn.addEventListener('click', ()=> openModal(signupModal));
$('#toSignup').addEventListener('click', (e)=>{ e.preventDefault(); closeModals(); openModal(signupModal); });
$('#toLogin').addEventListener('click', (e)=>{ e.preventDefault(); closeModals(); openModal(loginModal); });

function setUser(email, name='Guest'){
  localStorage.setItem('cb_user', JSON.stringify({email, name}));
  updateAuthUI();
}
function getUser(){
  try{ return JSON.parse(localStorage.getItem('cb_user')) }catch{ return null }
}
function clearUser(){ localStorage.removeItem('cb_user'); updateAuthUI(); toast('Logged out'); }
logoutBtn.addEventListener('click', clearUser);

function updateAuthUI(){
  const u = getUser();
  if(u){
    greeting.textContent = `Welcome, ${u.name || u.email}`;
    logoutBtn.hidden = false;
    loginBtn.style.display = 'none';
    signupBtn.style.display = 'none';
  }else{
    greeting.textContent = 'Welcome, Guest';
    logoutBtn.hidden = true;
    loginBtn.style.display = '';
    signupBtn.style.display = '';
  }
}
updateAuthUI();

$('#signupForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const name = $('#signupName').value.trim();
  const email = $('#signupEmail').value.trim();
  const pass = $('#signupPass').value.trim();
  if(!name || !email || !pass){ toast('Fill all fields'); return; }
  localStorage.setItem('cb_creds_'+email, JSON.stringify({email, pass, name}));
  setUser(email, name);
  closeModals();
  toast('Account created!');
});
$('#loginForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const email = $('#loginEmail').value.trim();
  const pass = $('#loginPass').value.trim();
  const cred = JSON.parse(localStorage.getItem('cb_creds_'+email) || 'null');
  if(!cred || cred.pass !== pass){ toast('Invalid credentials'); return; }
  setUser(email, cred.name || 'Guest');
  closeModals();
  toast('Logged in');
});

renderCart();