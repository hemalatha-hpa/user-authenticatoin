const loader = document.getElementById('loader');
const authContainer = document.getElementById('authContainer');
const overlayText = document.getElementById('overlayText');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginAlert = document.getElementById('loginAlert');
const registerAlert = document.getElementById('registerAlert');

// Loader animation
window.addEventListener('load', () => {
  setTimeout(() => {
    loader.style.opacity = '0';
    setTimeout(()=> loader.style.display='none',500);
    authContainer.classList.add('active');
  }, 1000);
});

// Overlay slide animation
function showRegister(){
  overlayText.style.transform = "translateY(-100%)";
  overlayText.innerText = "Join Us!";
  setTimeout(() => {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    overlayText.style.transform = "translateY(0)";
  }, 700);
}

function showLogin(){
  overlayText.style.transform = "translateY(-100%)";
  overlayText.innerText = "Welcome Back!";
  setTimeout(() => {
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    overlayText.style.transform = "translateY(0)";
  }, 700);
}

// Login submit
loginForm?.addEventListener('submit', async e=>{
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  try{
    const res = await fetch('http://localhost:5000/login',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({email,password})
    });
    const data = await res.json();
    loginAlert.innerText = data.message;
    loginAlert.className = data.message.includes("success") ? "alert success" : "alert error";
    if(res.ok) setTimeout(()=> window.location='dashboard.html',1000);
  }catch(err){
    loginAlert.innerText = err.message || "Login failed";
    loginAlert.className = "alert error";
  }
});

// Register submit
registerForm?.addEventListener('submit', async e=>{
  e.preventDefault();
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value.trim();
  const confirm = document.getElementById('signupConfirm').value.trim();
  if(password !== confirm){
    registerAlert.innerText = "Passwords do not match";
    registerAlert.className = "alert error";
    return;
  }
  try{
    const res = await fetch('http://localhost:5000/register',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name,email,password})
    });
    const data = await res.json();
    registerAlert.innerText = data.message;
    registerAlert.className = "alert success";
    if(res.ok) setTimeout(showLogin,1000);
  }catch(err){
    registerAlert.innerText = err.message || "Registration failed";
    registerAlert.className = "alert error";
  }
});