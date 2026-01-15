document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.querySelector(".login-button");
  const msg = document.getElementById("loginMsg");

  loginBtn.addEventListener("click", async () => {
    const email = document.querySelector(".username").value.trim();
    const password = document.querySelector(".password").value;

    if (!email || !password) {
      msg.textContent = "Email and password required";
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
        msg.textContent = "Invalid credentials";
        return;
      }

      /* 🔑 ROLE-BASED REDIRECT (FROM BACKEND) */
      window.location.href = data.redirect;

    } catch (err) {
      console.error("LOGIN ERROR:", err);
      msg.textContent = "Server error";
    }
  });
});
