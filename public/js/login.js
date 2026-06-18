// public/js/login.js

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");

    // Handle user login using async/await
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.getElementById("emailInput").value;
        const password = document.getElementById("passwordInput").value;

        try {
            // Sending authentication data to the backend API
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                // Securely storing the JSON Web Token in localStorage for session handling
                localStorage.setItem("token", data.token);
                
                alert("Login successful! Redirecting to home...");
                window.location.href = "index.html";
            } else {
                alert(data.message || "Invalid credentials. Please try again.");
            }

        } catch (error) {
            console.error("Login error:", error);
            alert("An error occurred during login. Please try again.");
        }
    });
});