document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      // Refresh cards and dropdown from the current server state.
      activitiesList.innerHTML = "";
      activitySelect.innerHTML = '<option value="">-- Select an activity --</option>';

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft = details.max_participants - details.participants.length;

        activityCard.innerHTML = `
          <h4>${name}</h4>
          <p>${details.description}</p>
          <p><strong>Schedule:</strong> ${details.schedule}</p>
          <p><strong>Availability:</strong> ${spotsLeft} spots left</p>
        `;

        const heading = document.createElement("p");
        heading.textContent = "Participants:";
        const participantsList = document.createElement("ul");
        participantsList.className = "participants-list";
        for (const email of details.participants) {
          const item = document.createElement("li");
          const address = document.createElement("span");
          address.textContent = email;
          const remove = document.createElement("button");
          remove.type = "button";
          remove.className = "remove-participant";
          remove.setAttribute("aria-label", "Unregister " + email);
          remove.textContent = "×";
          remove.addEventListener("click", async () => {
            try {
              const url = "/activities/" + encodeURIComponent(name) +
                "/unregister?email=" + encodeURIComponent(email);
              const result = await fetch(url, { method: "POST" });
              if (!result.ok) {
                const body = await result.json();
                throw new Error(body.detail || "Unable to unregister");
              }
              await fetchActivities();
              messageDiv.textContent = "Unregistered " + email;
              messageDiv.className = "success";
            } catch (error) {
              messageDiv.textContent = error.message;
              messageDiv.className = "error";
            }
          });
          item.append(address, remove);
          participantsList.appendChild(item);
        }
        activityCard.append(heading, participantsList);
        activitiesList.appendChild(activityCard);

        // Add option to select dropdown
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  // Handle form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        messageDiv.textContent = result.message;
        messageDiv.className = "success";
        signupForm.reset();
        await fetchActivities();
      } else {
        messageDiv.textContent = result.detail || "An error occurred";
        messageDiv.className = "error";
      }

      messageDiv.classList.remove("hidden");

      // Hide message after 5 seconds
      setTimeout(() => {
        messageDiv.classList.add("hidden");
      }, 5000);
    } catch (error) {
      messageDiv.textContent = "Failed to sign up. Please try again.";
      messageDiv.className = "error";
      messageDiv.classList.remove("hidden");
      console.error("Error signing up:", error);
    }
  });

  // Initialize app
  fetchActivities();
});
