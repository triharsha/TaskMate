// Toggle Forms
function showLogin() {
  document.getElementById("loginForm").classList.remove("d-none");
  document.getElementById("signupForm").classList.add("d-none");

  document.getElementById("loginTab").classList.add("active");
  document.getElementById("signupTab").classList.remove("active");
}

function showSignup() {
  document.getElementById("signupForm").classList.remove("d-none");
  document.getElementById("loginForm").classList.add("d-none");

  document.getElementById("signupTab").classList.add("active");
  document.getElementById("loginTab").classList.remove("active");
}



// Signup Logic
document.getElementById("signupForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const name = signupName.value;
  const email = signupEmail.value;
  const password = signupPassword.value;

  const user = { name, email, password };

  localStorage.setItem("taskmateUser", JSON.stringify(user));
  alert("Signup successful! Please login.");
  showLogin();
});

// Login Logic
document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const email = loginEmail.value;
  const password = loginPassword.value;

  const storedUser = JSON.parse(localStorage.getItem("taskmateUser"));

  if (!storedUser) {
    alert("No user found. Please sign up.");
    return;
  }

  if (email === storedUser.email && password === storedUser.password) {
    localStorage.setItem("isLoggedIn", "true");
    window.location.href = "dashboard.html";
  } else {
    alert("Invalid credentials");
  }
});

// Reset Password (Simulated)
function resetPassword() {
  alert("Password reset link sent to your email (simulated)");
}


window.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");

  if (mode === "signup") {
    showSignup();
  } else {
    showLogin(); // default
  }
});