const form = document.getElementById("register-form");
const errorBox = document.getElementById("form-error");
const submitBtn = document.getElementById("submit-btn");

if (EcoBinAPI.isAuthenticated()) {
  ecobinPostAuthRedirect();
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.add("visible");
}

function showExistingAccountError(email) {
  errorBox.innerHTML = `An account with that email already exists. <a href="index.html?email=${encodeURIComponent(email)}" style="color:inherit; text-decoration:underline; font-weight:700;">Sign in instead</a>`;
  errorBox.classList.add("visible");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.classList.remove("visible");

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirm-password").value;
  const role = document.getElementById("role").value;

  if (!name || !email || !password) {
    showError("Fill in your name, email and password.");
    return;
  }
  if (password.length < 8) {
    showError("Password must be at least 8 characters.");
    return;
  }
  if (password !== confirmPassword) {
    showError("Passwords don't match.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Creating account…";

  const result = await EcoBinAPI.register(name, email, password, role);

  if (!result.ok) {
    if (result.error && result.error.toLowerCase().includes("already exists")) {
      showExistingAccountError(email);
    } else {
      showError(result.error);
    }
    submitBtn.disabled = false;
    submitBtn.textContent = "Create account";
    return;
  }

  ecobinPostAuthRedirect();
});