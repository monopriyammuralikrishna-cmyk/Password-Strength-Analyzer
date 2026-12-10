
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const strengthText = document.getElementById("strengthText");
const strengthFill = document.getElementById("strengthFill");
const suggestion = document.getElementById("suggestion");
const generateButton = document.getElementById("generateButton");

// Password requirements
const requirements = {
    length: document.getElementById("length"),
    uppercase: document.getElementById("uppercase"),
    lowercase: document.getElementById("lowercase"),
    number: document.getElementById("number"),
    special: document.getElementById("special")
};

// Update requirement display
function updateRequirement(element, condition, message) {
    if (condition) {
        element.textContent = "✓ " + message;
        element.style.color = "green";
    } else {
        element.textContent = "✗ " + message;
        element.style.color = "#d9534f";
    }
}

// Check password strength
function checkPassword() {

    const password = passwordInput.value;

    const hasLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    updateRequirement(requirements.length, hasLength, "At least 8 characters");
    updateRequirement(requirements.uppercase, hasUppercase, "One uppercase letter");
    updateRequirement(requirements.lowercase, hasLowercase, "One lowercase letter");
    updateRequirement(requirements.number, hasNumber, "One number");
    updateRequirement(requirements.special, hasSpecial, "One special character");

    const score = [
        hasLength,
        hasUppercase,
        hasLowercase,
        hasNumber,
        hasSpecial
    ].filter(Boolean).length;

    let strength = "";
    let percentage = 0;
    let color = "";
    let tips = [];

    if (password.length === 0) {
        strengthText.textContent = "Not Entered";
        strengthFill.style.width = "0%";
        strengthFill.style.background = "#e74c3c";
        suggestion.textContent = "Enter a password to see suggestions.";
        return;
    }

    if (score <= 2) {
        strength = "Weak";
        percentage = 25;
        color = "#e74c3c";
        tips.push("Use at least 8 characters.");
        tips.push("Add uppercase and lowercase letters.");
        tips.push("Include numbers and special characters.");
    } 
    else if (score === 3) {
        strength = "Medium";
        percentage = 50;
        color = "#f39c12";
        tips.push("Add more character types.");
        tips.push("Use a longer password.");
    } 
    else if (score === 4) {
        strength = "Strong";
        percentage = 75;
        color = "#3498db";
        tips.push("Add the missing requirement to improve your password.");
    } 
    else {
        strength = "Very Strong";
        percentage = 100;
        color = "#27ae60";
        tips.push("Excellent! Your password meets all five requirements.");
    }

    strengthText.textContent = strength;
    strengthText.style.color = color;

    strengthFill.style.width = percentage + "%";
    strengthFill.style.background = color;

    suggestion.textContent = tips.join(" ");
}

// Show or hide password
togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        togglePassword.textContent = "Show";
    }

});

// Check password whenever user types
passwordInput.addEventListener("input", checkPassword);

// Generate strong password
generateButton.addEventListener("click", function () {

    const characters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";

    const randomValues = new Uint32Array(16);
    crypto.getRandomValues(randomValues);

    let newPassword = "";

    for (let i = 0; i < randomValues.length; i++) {
        newPassword += characters[randomValues[i] % characters.length];
    }

    passwordInput.value = newPassword;
    checkPassword();

});
