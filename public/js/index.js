// public/js/index.js

// Execute when the webpage content is fully loaded
document.addEventListener("DOMContentLoaded", () => {
    const searchForm = document.getElementById("searchForm");
    const tutorGrid = document.getElementById("tutorGrid");

    // Fetch and display tutors from backend API
    async function loadTutors(filters = "") {
        try {
            tutorGrid.innerHTML = '<p class="loading-text">Searching for matching tutors...</p>';
            
            // Calling our backend search endpoint
            const response = await fetch(`/api/tutors/search?${filters}`);
            const tutors = await response.json();

            // Clear loading text
            tutorGrid.innerHTML = "";

            if (tutors.length === 0) {
                tutorGrid.innerHTML = '<p class="loading-text">No tutors found matching your criteria.</p>';
                return;
            }

            // Loop through the data and build simple clean tutor cards
            tutors.forEach(tutor => {
                const card = document.createElement("div");
                card.className = "tutor-card";

                card.innerHTML = `
                    <h3>${tutor.name}</h3>
                    <p><strong>Subjects:</strong> ${tutor.subjects}</p>
                    <p><strong>Area:</strong> ${tutor.area}</p>
                    <p><strong>Medium:</strong> ${tutor.medium}</p>
                    <p><strong>Salary:</strong> ${tutor.salary_range || 'Negotiable'} BDT</p>
                `;
                tutorGrid.appendChild(card);
            });

        } catch (error) {
            tutorGrid.innerHTML = '<p class="loading-text">Error loading data. Please try again later.</p>';
            console.error("Fetch error:", error);
        }
    }

    // Handle real-time filtering upon form submission
    searchForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const area = document.getElementById("areaInput").value;
        const subject = document.getElementById("subjectInput").value;
        const medium = document.getElementById("mediumSelect").value;

        // Build query string dynamically based on inputs
        const queryParams = new URLSearchParams();
        if (area) queryParams.append("area", area);
        if (subject) queryParams.append("subject", subject);
        if (medium) queryParams.append("medium", medium);

        // Load tutors instantly without full page reload
        loadTutors(queryParams.toString());
    });

    // Initial load to show available tutors right away
    loadTutors();
});