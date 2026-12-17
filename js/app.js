// Get HTML elements
const pinInput = document.getElementById("pin");
const loginBtn = document.getElementById("login-btn");
const pinMessage = document.getElementById("pin-message");
const pinLogin = document.querySelector(".pin-login");
const moodApp = document.getElementById("mood-app");
const moodForm = document.getElementById("mood-form");
const moodText = document.getElementById("mood-log");
const moodButtons = document.querySelectorAll(".mood-btn");
const entriesList = document.getElementById("entries");
const weatherInfo = document.getElementById("weather-info");
const share = document.getElementById("share"); 

let selectedMood = "";

// Check if a PIN already exists
const isFirstRun = !localStorage.getItem("salt");

if (isFirstRun) {
    loginBtn.textContent = "Set PIN";
}

// Show the app
function showApp() {
    pinLogin.style.display = "none";
    moodApp.hidden = false;
    renderEntries();
}

// Display saved entries
function renderEntries() {
    entriesList.innerHTML = "";
    let entries = loadEntries();

    entries.reverse().forEach(entry => {
        let li = document.createElement("li");
        li.textContent = entry.date + ": " + entry.mood + " - " + entry.note + " (" + entry.weather + ")";
        entriesList.appendChild(li);
    });
}

// Login
function handleLogin() {
    let pin = pinInput.value;

    if (pin.length < 4) {
        pinMessage.textContent = "PIN must be at least 4 characters.";
        return;
    }

    if (isFirstRun) {
        setPin(pin);
        showApp();
    } else if (unlock(pin)) {
        showApp();
    } else {
        pinMessage.textContent = "Wrong PIN.";
    }
}

loginBtn.addEventListener("click", handleLogin);

// Login when Enter is pressed
pinInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        handleLogin();
    }
});

// Select a mood
moodButtons.forEach(button => {
    button.addEventListener("click", function() {
        if (!button.dataset.mood) return;
        selectedMood = button.dataset.mood;
        moodButtons.forEach(b => b.classList.remove("selected"));
        button.classList.add("selected");
    });
});

// Save mood entry
moodForm.addEventListener("submit", function(event) {
    event.preventDefault();
    let note = moodText.value.trim();

    if (selectedMood === "" && note === "") return;

    let weather = weatherInfo.textContent;

    if (weather.startsWith("Loading") || weather.startsWith("Could not")) {
        weather = "weather unavailable";
    }

    let entry = {
        mood: selectedMood || "not chosen",
        note: note,
        date: new Date().toLocaleString(),
        weather: weather
    };

    saveEntry(entry);
    moodText.value = "";
    selectedMood = "";
    moodButtons.forEach(button => button.classList.remove("selected"));
    renderEntries();
});

// Sharing functionality of the app


function entryToText(entry) {
    const note = entry.note ? ` - ${entry.note}` : "";
    return `${entry.date}: ${entry.mood}${note} (${entry.weather})`;
}

// Share an entry using the Web Share API or fallback to clipboard

async function shareEntry(entry) {
    const text = entryToText(entry);
    share.textContent = "";

    if (navigator.share) {
        try {
            await navigator.share({ title: "My Mind App entry", text: text });
        } catch (err) {
            // AbortError just means the user closed the share menu
            if (err.name !== "AbortError") {
                share.textContent = "Could not share this entry.";
            }
        }
    } else if (navigator.clipboard) {
        // Fallback: copy to the clipboard if sharing isn't supported
        try {
            await navigator.clipboard.writeText(text);
            share.textContent = "Sharing isn't supported here, so the entry was copied.";
        } catch {
            share.textContent = "Could not copy this entry.";
        }
    } else {
        share.textContent = "Sharing isn't supported in this browser.";
    }
}

// Render entries in the reverse order, recent mood entry will be shown first
function renderEntries() {
    entriesList.textContent = "";
    loadEntries().reverse().forEach(entry => {
        const li = document.createElement("li");
        li.textContent = entryToText(entry) + " ";

        const shareBtn = document.createElement("button"); 
        shareBtn.type = "button";
        shareBtn.className = "mood-btn";
        shareBtn.textContent = "Share";
        shareBtn.addEventListener("click", () => shareEntry(entry));

        li.appendChild(shareBtn);
        entriesList.appendChild(li);
    });
}
// Register the service worker for the app to work offline and link to the service worker script.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(err =>
      console.error('Service worker registration failed:', err)
    );
  });
}