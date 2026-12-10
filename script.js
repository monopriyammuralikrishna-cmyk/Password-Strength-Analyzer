
// Get HTML elements

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

const strengthText = document.getElementById("strengthText");
const strengthFill = document.getElementById("strengthFill");

const suggestion = document.getElementById("suggestion");

const generateButton = document.getElementById("generateButton");

const generatedBox = document.getElementById("generatedBox");
const generatedPassword = document.getElementById("generatedPassword");

const copyButton = document.getElementById("copyButton");
const copyMessage = document.getElementById("copyMessage");

// Password requirements

const requirements = {
    length: document.getElementById("length"),
    uppercase: document.getElementById("uppercase"),
    lowercase: document.getElementById("lowercase"),
    number: document.getElementById("number"),
    special: document.getElementById("special")
};

// Update requirement status

function updateRequirement(element, condition, message) {

    if (condition) {
        element.textContent = "✓ " + message;
        element.style.color = "green";
    } else {
        element.textContent = "✗ " + message;
        element.style.color = "#d9534f";
    }

}

// Check original password strength

function checkPassword() {

    const password = passwordInput.value;

    const hasLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    updateRequirement(
        requirements.length,
        hasLength,
        "At least 8 characters"
    );

    updateRequirement(
        requirements.uppercase,
        hasUppercase,
        "One uppercase letter"
    );

    updateRequirement(
        requirements.lowercase,
        hasLowercase,
        "One lowercase letter"
    );

    updateRequirement(
        requirements.number,
        hasNumber,
        "One number"
    );

    updateRequirement(
        requirements.special,
        hasSpecial,
        "One special character"
    );

    const score = [
        hasLength,
        hasUppercase,
        hasLowercase,
        hasNumber,
        hasSpecial
    ].filter(Boolean).length;

    // Empty password

    if (password.length === 0) {

        strengthText.textContent = "Not Entered";
        strengthText.style.color = "#27ae60";

        strengthFill.style.width = "0%";

        suggestion.textContent =
            "Enter a password to see suggestions.";

        return;
    }

    let strength;
    let percentage;
    let color;
    let tips = [];

    // Weak password

    if (score <= 2) {

        strength = "Weak";
        percentage = 25;
        color = "#e74c3c";

        tips.push("Use at least 8 characters.");
        tips.push("Add uppercase and lowercase letters.");
        tips.push("Include numbers and special characters.");

    }

    // Medium password

    else if (score === 3) {

        strength = "Medium";
        percentage = 50;
        color = "#f39c12";

        tips.push("Add more character types.");
        tips.push("Use a longer password.");

    }

    // Strong password

    else if (score === 4) {

        strength = "Strong";
        percentage = 75;
        color = "#3498db";

        tips.push("Add the missing requirement to improve your password.");

    }

    // Very strong password

    else {

        strength = "Very Strong";
        percentage = 100;
        color = "#27ae60";

        tips.push(
            "Excellent! Your password meets all five requirements."
        );

    }

    strengthText.textContent = strength;
    strengthText.style.color = color;

    strengthFill.style.width = percentage + "%";
    strengthFill.style.backgroundColor = color;

    suggestion.textContent = tips.join(" ");

}

// Show and hide original password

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

// Generate a separate strong password

function randomCharacter(characters) {

    const random = new Uint32Array(1);

    crypto.getRandomValues(random);

    return characters[random[0] % characters.length];

}

generateButton.addEventListener("click", function () {

    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const special = "!@#$%^&*";

    const allCharacters =
        uppercase + lowercase + numbers + special;

    // Include all four character types

    let password = [
        randomCharacter(uppercase),
        randomCharacter(lowercase),
        randomCharacter(numbers),
        randomCharacter(special)
    ];

    // Add more random characters

    while (password.length < 16) {

        password.push(randomCharacter(allCharacters));

    }

    // Shuffle password characters

    for (let i = password.length - 1; i > 0; i--) {

        const random = new Uint32Array(1);

        crypto.getRandomValues(random);

        const j = random[0] % (i + 1);

        [password[i], password[j]] =
            [password[j], password[i]];

    }

    // Display separately

    generatedPassword.value = password.join("");

    generatedBox.hidden = false;

    copyMessage.textContent =
        "Your new password is ready!";

    copyButton.textContent = "Copy";

});

// Copy generated password

copyButton.addEventListener("click", async function () {

    try {

        await navigator.clipboard.writeText(
            generatedPassword.value
        );

        copyMessage.textContent =
            "Password copied successfully!";

        copyButton.textContent = "Copied!";

    } catch (error) {

        copyMessage.textContent =
            "Copy unavailable. Please select and copy manually.";

    }

});
