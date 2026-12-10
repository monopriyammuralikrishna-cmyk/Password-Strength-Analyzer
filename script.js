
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

// Check password only when button is clicked
function checkPassword() {
    const password = passwordInput.value;

    if (password.length === 0) {
        strengthText.textContent = "Not Entered";
        strengthFill.style.width = "0%";
        suggestion.textContent = "Please enter a password first.";

        [
            lengthCheck,
            uppercaseCheck,
            lowercaseCheck,
            numberCheck,
            specialCheck
        ].forEach(item => item.classList.remove("valid"));

        return;
    }

    const checks = [
        {
            element: lengthCheck,
            passed: password.length >= 8,
            message: "Use at least 8 characters."
        },
        {
            element: uppercaseCheck,
            passed: /[A-Z]/.test(password),
            message: "Add at least one uppercase letter (A-Z)."
        },
        {
            element: lowercaseCheck,
            passed: /[a-z]/.test(password),
            message: "Add at least one lowercase letter (a-z)."
        },
        {
            element: numberCheck,
            passed: /[0-9]/.test(password),
            message: "Add at least one number (0-9)."
        },
        {
            element: specialCheck,
            passed: /[^A-Za-z0-9]/.test(password),
            message: "Add at least one special character (@, #, $)."
        }
    ];

    checks.forEach(check => {
        check.element.classList.toggle("valid", check.passed);
    });

    const score = checks.filter(check => check.passed).length;

    const missingSuggestions = checks
        .filter(check => !check.passed)
        .map(check => check.message);

    if (score <= 2) {
        strengthText.textContent = "Weak";
        strengthFill.style.width = "25%";
        strengthFill.style.backgroundColor = "#e74c3c";
    } else if (score <= 4) {
        strengthText.textContent = "Medium";
        strengthFill.style.width = "65%";
        strengthFill.style.backgroundColor = "#f39c12";
    } else {
        strengthText.textContent = "Strong";
        strengthFill.style.width = "100%";
        strengthFill.style.backgroundColor = "#27ae60";
    }

    if (missingSuggestions.length > 0) {
        suggestion.textContent =
            "Your password needs improvement. " +
            missingSuggestions.join(" ") +
            " Also, use a unique password that you have not used on other accounts.";
    } else {
        suggestion.textContent =
            "Excellent! Your password meets all five requirements. " +
            "Remember to use a unique password for every account.";
    }
}

// Run only when Check Password is clicked
checkButton.addEventListener("click", checkPassword);


