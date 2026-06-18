// public/js/register.js

document.addEventListener("DOMContentLoaded", () => {
    const registerForm = document.getElementById("registerForm");

    // Handle user registration using async/await
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Capture input values safely
        const name = document.getElementById("nameInput").value;
        const email = document.getElementById("emailInput").value;
        const password = document.getElementById("passwordInput").value;
        const role = document.getElementById("roleSelect").value;

        try {
            // Sending registration request to backend API
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password, role })
            });

            const data = await response.json();

            if (response.ok) {
                alert("Registration successful! Redirecting to login page...");
                window.location.href = "login.html";
            } else {
                alert(data.message || "Registration failed. Please try again.");
            }

        } catch (error) {
            console.error("Registration error:", error);
            alert("Something went wrong. Please check your connection.");
        }
    });
});



