const $ = (selector) => document.querySelector(selector);

const form = $("#loginForm");
const email = $("#email");
const password = $("#password");
const togglePassword = $("#togglePassword");
const strengthBar = $("#strengthBar");
const strengthCaption = $("#strengthCaption");
const formMessage = $("#formMessage");
const terminalLines = $("#terminalLines");
const toast = $("#toast");

const commonPasswords = [
  "12345678", "123456789", "password", "Password1!", 
  "qwerty123", "admin123", "11111111", "abc12345"
];

function addLog(message, state = "OK") {
  const line = document.createElement("p");
  const tag = document.createElement("b");
  tag.textContent = `[ ${state.padEnd(4, " ")} ] `;
  line.append(tag, document.createTextNode(message));
  terminalLines.append(line);
  while (terminalLines.children.length > 4) terminalLines.removeChild(terminalLines.firstChild);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

email.addEventListener("input", () => {
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value);
  $("#emailCheck").style.opacity = valid ? "1" : "0";
});

password.addEventListener("input", () => {
  const value = password.value;
  let score = 0;
  if (value.length >= 8) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  // Check for special characters
  const isCommon = commonPasswords.some(p => value.toLowerCase().includes(p.toLowerCase()));
  if (value.length >= 12) score++;
  if (value.length >= 16) score++;
  if (isCommon) score = Math.min(score, 1);

  // Adjust score to fit within 0-4 range for display purposes
  score = Math.min(4, Math.floor((score / 6) * 4));
  if (value.length < 12 && score === 4) score = 3; // If the password is less than 12 characters, cap the score at 3
  if (/[^A-Za-z0-9]/.test(value)) score++;
  const labels = ["AWAITING INPUT", "WEAK KEY", "FAIR KEY", "STRONG KEY", "EXCELLENT"];
  const colors = ["#65efff", "#ff7777", "#f3c66e", "#70e5b5", "#65efff"];
  strengthBar.style.width = value ? `${score * 25}%` : "0";
  strengthBar.style.background = colors[score];
  strengthBar.style.boxShadow = `0 0 8px ${colors[score]}`;
  strengthCaption.textContent = value ? labels[score] : labels[0];
  strengthCaption.style.color = value ? colors[score] : "";
});

togglePassword.addEventListener("click", () => {
  const showing = password.type === "text";
  password.type = showing ? "password" : "text";
  togglePassword.setAttribute("aria-label", showing ? "Show password" : "Hide password");
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.classList.remove("error");
  if (!email.value.trim() || !password.value) {
    formMessage.textContent = "Please enter your identity and access key.";
    formMessage.classList.add("error");
    addLog("Authentication request rejected: missing credentials.", "WARN");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    formMessage.textContent = "That email format doesn't look right.";
    formMessage.classList.add("error");
    addLog("Identity format validation failed.", "WARN");
    return;
  }

  if (commonPasswords.some(p => password.value.toLowerCase().includes(p.toLowerCase()))) {
    formMessage.textContent = "This access key is too common and easily guessed.";
    formMessage.classList.add("error");
    addLog("Security check failed: common password pattern detected.", "WARN");
    return;
  }
  const button = $(".submit-btn");
  const buttonText = $(".btn-text");
  button.disabled = true;
  buttonText.textContent = "VERIFYING CREDENTIALS...";
  addLog("Credentials received. Running local demo checks...");
  window.setTimeout(() => {
    button.disabled = false;
    buttonText.textContent = "INITIATE SECURE LOGIN";
    formMessage.textContent = "Demo only — connect a backend to authenticate users.";
    addLog("Demo flow complete. No credentials were transmitted.", "INFO");
    showToast("Front-end demo complete — no real sign-in occurred.");
  }, 1000);
});

$("#passkeyBtn").addEventListener("click", () => {
  showToast("Passkey UI demo — WebAuthn is not connected yet.");
  addLog("Passkey request previewed. WebAuthn provider not configured.", "INFO");
});

$("#recoveryLink").addEventListener("click", (event) => {
  event.preventDefault();
  showToast("Recovery flow is a visual demo. Connect a secure recovery service.");
  addLog("Recovery route requested (demo).", "INFO");
});

$("#motionToggle").addEventListener("click", () => {
  const off = document.body.classList.toggle("motion-off");
  $("#motionLabel").textContent = off ? "MOTION OFF" : "MOTION ON";
  $("#motionToggle").setAttribute("aria-pressed", String(!off));
});

const card = $("#loginCard");
if (window.matchMedia("(pointer: fine)").matches) {
  card.addEventListener("pointermove", (event) => {
    if (document.body.classList.contains("motion-off")) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1000px) rotateY(${x * 3.5}deg) rotateX(${-y * 3.5}deg) translateY(-2px)`;
  });
  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
}
