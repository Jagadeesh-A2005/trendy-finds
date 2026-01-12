document.querySelector(".login-button").addEventListener("click", async () => {
  const email = document.querySelector(".username").value;
  const password = document.querySelector(".password").value;
  const msg = document.getElementById("loginMsg");

  if (!email || !password) {
    msg.innerText = "Enter email and password";
    return;
  }

  try {
    const res = await fetch("/login", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.success) {
      // ✅ REDIRECT TO HOME PAGE
      window.location.href = "home.html";
    } else {
      msg.innerText = "Invalid email or password";
    }
  } catch (err) {
    console.error(err);
    msg.innerText = "Server error";
  }
});
