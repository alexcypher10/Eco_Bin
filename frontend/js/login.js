const form = document.getElementById("login-form");
const errorBox = document.getElementById("form-error");
const submitBtn = document.getElementById("submit-btn");

if (EcoBinAPI.isAuthenticated()) {
  window.location.href = "dashboard.html";
}

const prefillEmail = new URLSearchParams(window.location.search).get("email");
if (prefillEmail) {
  const emailField = document.getElementById("email");
  emailField.value = prefillEmail;
  document.getElementById("password").focus();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.classList.remove("visible");

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  submitBtn.disabled = true;
  submitBtn.textContent = "Signing in…";

  const result = await EcoBinAPI.login(email, password);

  if (!result.ok) {
    errorBox.textContent = result.error;
    errorBox.classList.add("visible");
    submitBtn.disabled = false;
    submitBtn.textContent = "Sign in";
    return;
  }

  window.location.href = "dashboard.html";
});