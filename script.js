
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const strengthText = document.getElementById("strengthText");
const strengthFill = document.getElementById("strengthFill");
const suggestion = document.getElementById("suggestion");
const checkButton = document.getElementById("generateButton");

const lengthCheck = document.getElementById("length");
const uppercaseCheck = document.getElementById("uppercase");
const lowercaseCheck = document.getElementById("lowercase");
const numberCheck = document.getElementById("number");
const specialCheck = document.getElementById("special");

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

// Check password strength
function checkPassword() {
    const password = passwordInput.value;

    if (password.length === 0) {
        strengthText.textContent = "Not Entered";
        strengthFill.style.width = "0%";
        suggestion.textContent = "Enter your password to check its strength.";

        [lengthCheck, uppercaseCheck, lowercaseCheck, numberCheck, specialCheck]
            .forEach(item => item.classList.remove("valid"));

        return;
    }

    const hasLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    lengthCheck.classList.toggle("valid", hasLength);
    uppercaseCheck.classList.toggle("valid", hasUppercase);
    lowercaseCheck.classList.toggle("valid", hasLowercase);
    numberCheck.classList.toggle("valid", hasNumber);
    specialCheck.classList.toggle("valid", hasSpecial);

    const score = [
        hasLength,
        hasUppercase,
        hasLowercase,
        hasNumber,
        hasSpecial
    ].filter(Boolean).length;

    if (score <= 2) {
        strengthText.textContent = "Weak";
        strengthFill.style.width = "25%";
        strengthFill.style.backgroundColor = "#e74c3c";
        suggestion.textContent =
            "Your password is weak. Try another password! Add more characters, uppercase letters, numbers and special symbols.";
    } else if (score <= 4) {
        strengthText.textContent = "Medium";
        strengthFill.style.width = "65%";
        strengthFill.style.backgroundColor = "#f39c12";
        suggestion.textContent =
            "Your password is medium. Try improving it by adding the missing requirements.";
    } else {
        strengthText.textContent = "Strong";
        strengthFill.style.width = "100%";
        strengthFill.style.backgroundColor = "#27ae60";
        suggestion.textContent =
            "Great! Your password meets all five requirements.";
    }
}

// Check when typing
passwordInput.addEventListener("input", checkPassword);

// Check when button is clicked
checkButton.addEventListener("click", checkPassword);

