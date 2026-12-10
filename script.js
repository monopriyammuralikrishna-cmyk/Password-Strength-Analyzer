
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

// Create a separate breach result area
const breachResult = document.createElement("p");
breachResult.id = "breachResult";
breachResult.style.marginTop = "15px";
breachResult.style.fontSize = "14px";
breachResult.style.lineHeight = "1.6";
suggestion.parentNode.appendChild(breachResult);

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

// Convert password into SHA-1 hash locally
async function createSHA1(password) {
    const data = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-1", data);

    return Array.from(new Uint8Array(hashBuffer))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
}

// Check password against known breached passwords
async function checkBreachedPassword(password) {
    breachResult.textContent = "Checking known data breaches...";
    breachResult.style.color = "#7655c9";

    try {
        const hash = await createSHA1(password);

        const prefix = hash.substring(0, 5);
        const suffix = hash.substring(5);

        const response = await fetch(
            `https://api.pwnedpasswords.com/range/${prefix}`
        );

        if (!response.ok) {
            throw new Error("Breach service unavailable");
        }

        const results = await response.text();

        const match = results
            .split(/\r?\n/)
            .find(line => line.split(":")[0] === suffix);

        if (match) {
            const count = Number(match.split(":")[1]);

            breachResult.textContent =
                `Warning! This password has appeared in known data breaches ${count.toLocaleString()} times. Please choose another password.`;

            breachResult.style.color = "#e74c3c";
        } else {
            breachResult.textContent =
                "Good news! This password was not found in the known breached-password database. This does not guarantee that it has never been exposed.";

            breachResult.style.color = "#27ae60";
        }

    } catch (error) {
        breachResult.textContent =
            "Unable to check data breaches right now. Please try again later.";

        breachResult.style.color = "#e67e22";
    }
}

// Check password only when button is clicked
async function checkPassword() {
    const password = passwordInput.value;

    if (password.length === 0) {
        strengthText.textContent = "Not Entered";
        strengthFill.style.width = "0%";
        suggestion.textContent = "Please enter a password first.";
        breachResult.textContent = "";

        [
            lengthCheck,
            uppercaseCheck,
            lowercaseCheck,
            numberCheck,
            specialCheck
        ].forEach(item => item.classList.remove("valid"));

        return;
    }

    checkButton.disabled = true;
    checkButton.textContent = "Checking...";

    try {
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
                " Use a unique password for every account.";
        } else {
            suggestion.textContent =
                "Excellent! Your password meets all five requirements. " +
                "Remember to use a unique password for every account.";
        }

        // Check for exposed passwords
        await checkBreachedPassword(password);

    } catch (error) {
        breachResult.textContent =
            "Something went wrong while checking the password.";
    } finally {
        checkButton.disabled = false;
        checkButton.textContent = "Check Password";
    }
}

// Run only when Check Password is clicked
checkButton.addEventListener("click", checkPassword);

