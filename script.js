
const passwordInput = document.getElementById("password");
const toggleButton = document.getElementById("togglePassword");
const checkButton = document.getElementById("checkButton");

const strengthText = document.getElementById("strengthText");
const strengthFill = document.getElementById("strengthFill");

const suggestion = document.getElementById("suggestion");

const alternativeSection = document.getElementById("alternativeSection");
const alternativePassword = document.getElementById("alternativePassword");
const copyAlternative = document.getElementById("copyAlternative");
const generateAlternative = document.getElementById("generateAlternative");
const copyMessage = document.getElementById("copyMessage");

let currentAlternative = "";

toggleButton.addEventListener("click", function () {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        toggleButton.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        toggleButton.textContent = "Show";
    }
});

function updateRequirement(id, condition, message) {
    const element = document.getElementById(id);
    element.textContent = (condition ? "✅ " : "❌ ") + message;
}

function generateStrongPassword() {
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const special = "!@#$%^&*";
    const all = upper + lower + numbers + special;

    const randomIndex = (max) => {
        const values = new Uint32Array(1);
        const limit = Math.floor(4294967296 / max) * max;

        do {
            crypto.getRandomValues(values);
        } while (values[0] >= limit);

        return values[0] % max;
    };

    const characters = [
        upper[randomIndex(upper.length)],
        lower[randomIndex(lower.length)],
        numbers[randomIndex(numbers.length)],
        special[randomIndex(special.length)]
    ];

    while (characters.length < 16) {
        characters.push(all[randomIndex(all.length)]);
    }

    for (let i = characters.length - 1; i > 0; i--) {
        const j = randomIndex(i + 1);
        [characters[i], characters[j]] = [characters[j], characters[i]];
    }

    return characters.join("");
}

function showAlternative() {
    currentAlternative = generateStrongPassword();
    alternativePassword.textContent = currentAlternative;
    copyMessage.textContent = "";
    alternativeSection.style.display = "block";
}

generateAlternative.addEventListener("click", showAlternative);

copyAlternative.addEventListener("click", async function () {
    try {
        await navigator.clipboard.writeText(currentAlternative);
        copyMessage.textContent = "Password copied successfully!";
    } catch (error) {
        copyMessage.textContent = "Copy failed. Please copy it manually.";
    }
});

async function createSHA1(password) {
    const data = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest("SHA-1", data);

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
}

async function checkBreachedPassword(password) {
    const breachId = "breachResult";
    let result = document.getElementById(breachId);

    if (!result) {
        result = document.createElement("p");
        result.id = breachId;
        suggestion.appendChild(result);
    }

    result.textContent = "Checking known password breaches...";

    try {
        const hash = await createSHA1(password);
        const prefix = hash.substring(0, 5);
        const suffix = hash.substring(5);

        const response = await fetch(
            "https://api.pwnedpasswords.com/range/" + prefix
        );

        if (!response.ok) {
            throw new Error("Breach check unavailable");
        }

        const data = await response.text();

        const found = data.split("\n").some(line => {
            const parts = line.trim().split(":");
            return parts[0] === suffix && Number(parts[1]) > 0;
        });

        if (found) {
            result.textContent =
                "⚠️ This password has appeared in known data breaches. Do not use it.";
            result.style.color = "#dc3545";
        } else {
            result.textContent =
                "✅ This password was not found in the checked breach database.";
            result.style.color = "#27834a";
        }
    } catch (error) {
        result.textContent =
            "Breach check is currently unavailable. Please try again later.";
        result.style.color = "#d97706";
    }
}

async function checkPassword() {
    const password = passwordInput.value;

    if (password.length === 0) {
        alert("Please enter a password first.");
        return;
    }

    checkButton.disabled = true;
    checkButton.textContent = "Checking...";

    alternativeSection.style.display = "none";
    currentAlternative = "";

    const hasLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    updateRequirement("length", hasLength, "At least 8 characters");
    updateRequirement("uppercase", hasUppercase, "One uppercase letter");
    updateRequirement("lowercase", hasLowercase, "One lowercase letter");
    updateRequirement("number", hasNumber, "One number");
    updateRequirement("special", hasSpecial, "One special character");

    const score = [
        hasLength,
        hasUppercase,
        hasLowercase,
        hasNumber,
        hasSpecial
    ].filter(Boolean).length;

    if (score <= 2) {
        strengthText.textContent = "Weak Password";
        strengthFill.style.width = "33%";
        strengthFill.style.background = "#dc3545";
    } else if (score <= 4) {
        strengthText.textContent = "Medium Password";
        strengthFill.style.width = "66%";
        strengthFill.style.background = "#ffc107";
    } else {
        strengthText.textContent = "Strong Password";
        strengthFill.style.width = "100%";
        strengthFill.style.background = "#28a745";
    }

    let messages = [];

    if (!hasLength) messages.push("Use at least 8 characters.");
    if (!hasUppercase) messages.push("Add an uppercase letter.");
    if (!hasLowercase) messages.push("Add a lowercase letter.");
    if (!hasNumber) messages.push("Add a number.");
    if (!hasSpecial) messages.push("Add a special character.");

    if (messages.length > 0) {
        suggestion.innerHTML =
            "<strong>Improve your password:</strong><ul>" +
            messages.map(message => "<li>" + message + "</li>").join("") +
            "</ul>";
    } else {
        suggestion.innerHTML =
            "✅ Your password meets all five basic requirements.";
    }

    showAlternative();

    try {
        await checkBreachedPassword(password);
    } finally {
        checkButton.disabled = false;
        checkButton.textContent = "Check Password";
    }
}

checkButton.addEventListener("click", checkPassword);

