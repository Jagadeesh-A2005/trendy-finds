/* ================= ANIMATION CODE ================= */
let usernameInput = document.querySelector(".username");
let passwordInput = document.querySelector(".password");
let confirmPasswordInput = document.querySelector(".confirm-password");
let showPasswordButton = document.querySelector(".password-button");
let face = document.querySelector(".face");

/* password focus */
passwordInput.addEventListener("focus", () => {
  document.querySelectorAll(".hand").forEach(h => h.classList.add("hide"));
});
passwordInput.addEventListener("blur", () => {
  document.querySelectorAll(".hand").forEach(h => h.classList.remove("hide"));
});

/* username rotation */
usernameInput.addEventListener("input", _.throttle((e) => {
  let length = Math.min(e.target.value.length - 10, 15);
  face.style.setProperty("--rotate-head", `${-length}deg`);
}, 100));

/* show/hide password */
showPasswordButton.addEventListener("click", () => {
  passwordInput.type =
    passwordInput.type === "password" ? "text" : "password";
});

/* ================= SIGNUP LOGIC ================= */

document.querySelector(".login-button").addEventListener("click", async () => {
  const name = usernameInput.value.trim();
  const email = document.querySelector(".email").value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;
  const msg = document.getElementById("signupMsg");

  msg.innerText = "";

  if (!name || !email || !password || !confirmPassword) {
    msg.innerText = "All fields are required";
    return;
  }

  /* ❌ PASSWORD MISMATCH BLOCK */
  if (password !== confirmPassword) {
    msg.innerText = "Passwords do not match";
    return;
  }

  /* ✅ SEND TO SERVER ONLY IF VALID */
  const res = await fetch("http://localhost:4000/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password })
  });

  const data = await res.json();

  if (data.success) {
    window.location.href = "login.html";
  } else {
    msg.innerText = data.message;
  }
});
