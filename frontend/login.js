document.addEventListener("DOMContentLoaded", () => {
  const face = document.getElementById("bearFace");
  const eyes = document.getElementById("bearEyes");
  const leftEye = document.querySelector(".eye--left");

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const toggleBtn = document.getElementById("togglePassword");
  const loginBtn = document.getElementById("loginBtn");
  const msg = document.getElementById("loginMsg");

  /* =====================
     EYE TRACKING
  ===================== */
  emailInput.addEventListener("focus", () => {
    document.addEventListener("mousemove", trackEyes);
  });

  emailInput.addEventListener("blur", () => {
    document.removeEventListener("mousemove", trackEyes);
    face.style.setProperty("--rotate-head", "0deg");
  });

  function trackEyes(e) {
    const x = window.innerWidth / 2;
    const delta = (e.clientX - x) / x;
    const rotate = Math.max(-10, Math.min(10, delta * 10));
    face.style.setProperty("--rotate-head", `${rotate}deg`);
  }

  /* =====================
     PASSWORD FOCUS
  ===================== */
  passwordInput.addEventListener("focus", () => {
    eyes.classList.add("closed");
    face.style.setProperty("--rotate-head", "0deg");
  });

  passwordInput.addEventListener("blur", () => {
    if (passwordInput.type === "text") {
      eyes.classList.remove("closed");
    }
  });

  /* =====================
     SHOW / HIDE PASSWORD
  ===================== */
  toggleBtn.addEventListener("click", () => {
    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      toggleBtn.textContent = "hide";
      eyes.classList.remove("closed");
    } else {
      passwordInput.type = "password";
      toggleBtn.textContent = "show";
      eyes.classList.add("closed");
    }
  });

  /* =====================
     LOGIN
  ===================== */
  loginBtn.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      msg.textContent = "All fields required";
      return;
    }

    try {
      const res = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!data.success) {
        msg.textContent = "Invalid email or password";
        return;
      }

      /* 🐻 BLINK LEFT EYE ON SUCCESS */
      leftEye.classList.add("blink");
      setTimeout(() => {
        window.location.href = data.redirect;
      }, 400);

    } catch (err) {
      console.error(err);
      msg.textContent = "Server error";
    }
  });
});
