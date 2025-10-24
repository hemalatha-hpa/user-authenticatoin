document.addEventListener("DOMContentLoaded",()=>{

  const registerForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");
  const loginAlert = document.getElementById("loginAlert");
  const registerAlert = document.getElementById("registerAlert");

  // ---------- Register ----------
  if(registerForm){
    registerForm.addEventListener("submit", async e=>{
      e.preventDefault();
      const formData = {
        name: document.getElementById("signupName").value,
        email: document.getElementById("signupEmail").value,
        password: document.getElementById("signupPassword").value
      };
      try{
        const res = await fetch("/register", {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body: JSON.stringify(formData)
        });
        const data = await res.json();
        registerAlert.textContent = data.message;
        if(data.success){
          localStorage.setItem("user", data.user.name);
          window.location.href="/dashboard.html";
        }
      } catch(err){ console.error(err); registerAlert.textContent="Server error";}
    });
  }

  // ---------- Login ----------
  if(loginForm){
    loginForm.addEventListener("submit", async e=>{
      e.preventDefault();
      const formData = {
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
      };
      try{
        const res = await fetch("/login", {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body: JSON.stringify(formData)
        });
        const data = await res.json();
        loginAlert.textContent = data.message;
        if(data.success){
          localStorage.setItem("user", data.user.name);
          window.location.href="/dashboard.html";
        }
      } catch(err){ console.error(err); loginAlert.textContent="Server error";}
    });
  }

  // ---------- Forgot Password ----------
  const forgotLink = document.getElementById("forgotLink");
  const otpModal = document.getElementById("otpModal");
  const sendOtpBtn = document.getElementById("sendOtpBtn");
  const otpAlert = document.getElementById("otpAlert");

  forgotLink.addEventListener("click",()=>{ otpModal.style.display="block"; });

  sendOtpBtn.addEventListener("click", async()=>{
    const email = document.getElementById("forgotEmail").value;
    if(!email){ otpAlert.textContent="Enter your email"; return; }
    try{
      const res = await fetch("/forgot-password", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({email})
      });
      const data = await res.json();
      otpAlert.textContent = data.message;
    } catch(err){ console.error(err); otpAlert.textContent="Server error";}
  });
 

});