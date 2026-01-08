/* ================= ANIMATION CODE (UNCHANGED) ================= */
let usernameInput = document.querySelector(".username");
let passwordInput = document.querySelector(".password");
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
  let length = Math.min(e.target.value.length - 16, 19);
  face.style.setProperty("--rotate-head", `${-length}deg`);
}, 100));

/* show/hide password */
showPasswordButton.addEventListener("click", () => {
  passwordInput.type = passwordInput.type === "password" ? "text" : "password";
});

/* ================= DB LOGIN LOGIC (NEW) ================= */

document.querySelector(".login-button").addEventListener("click", async () => {
  const email = usernameInput.value;
  const password = passwordInput.value;
  const msg = document.getElementById("loginMsg");

  if (!email || !password) {
    msg.innerText = "Enter email and password";
    return;
  }

  const res = await fetch("http://localhost:4000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (data.success) {
    localStorage.setItem("loggedIn", "true");
    window.location.href = "http://localhost:3000/index.html";
  } else {
    msg.innerText = data.message;
  }
});
