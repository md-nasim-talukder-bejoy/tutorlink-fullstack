// Execute this code as soon as the page loads
document.addEventListener("DOMContentLoaded", async () => {
    // Get the stored token from localStorage
    const token = localStorage.getItem("token");

    // If no token is found, redirect user immediately to login page
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        // Fetch protected data from backend server
        const response = await fetch("/api/auth/dashboard", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        const data = await response.json();

        // If server says token is invalid or expired
        if (!response.ok) {
            alert(data.message || "Session expired. Please login again.");
            localStorage.removeItem("token");
            window.location.href = "login.html";
            return;
        }

        // Display user data on the UI
        document.getElementById("userName").textContent = data.user.name;
        document.getElementById("userEmail").textContent = data.user.email;

    } catch (error) {
        console.error("Error fetching dashboard data:", error);
        alert("Something went wrong. Redirecting to login.");
        window.location.href = "login.html";
    }
});

// Logout functionality
document.getElementById("logoutBtn").addEventListener("click", () => {
    // Remove token and clear session
    localStorage.removeItem("token");
    // Redirect to login page
    window.location.href = "login.html";
});