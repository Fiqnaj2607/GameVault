
document.addEventListener("DOMContentLoaded", function () {

    const themeButton = document.getElementById("themeToggle");
    const logo = document.getElementById("gameVaultLogo");
    const html = document.documentElement;

    // Get previously selected theme
    let savedTheme = localStorage.getItem("gamevault-theme");

    if (savedTheme !== "light" && savedTheme !== "dark") {
        savedTheme = "dark";
    }

    function applyTheme(theme) {

        // Change website theme
        html.setAttribute("data-bs-theme", theme);

        // Change logo
        if (logo) {
            logo.src = theme === "dark"
                ? "/images/night-mode-logo.png"
                : "/images/light-mode-logo.png";
        }

        // Keep login and registration logos in sync too.
        updateAccountLogo(theme);

        // Update button icon
        if (themeButton) {
            themeButton.textContent =
                theme === "dark" ? "☀️" : "🌙";
        }

        // Remember selection
        localStorage.setItem("gamevault-theme", theme);
    }

    // Apply theme when page loads
    applyTheme(savedTheme);

    // Change theme when clicked
    if (themeButton) {
        themeButton.addEventListener("click", function () {

            const currentTheme =
                html.getAttribute("data-bs-theme");

            const newTheme =
                currentTheme === "dark" ? "light" : "dark";

            applyTheme(newTheme);
        });
    }
});

/* LOGIN & REGISTER THEME LOGO */

function updateAccountLogo(theme) {

    const accountLogos =
        document.querySelectorAll(".gv-account-logo-img");

    const logoPath = theme === "dark"
        ? "/images/night-mode-logo.png"
        : "/images/light-mode-logo.png";

    accountLogos.forEach(logo => {
        logo.src = logoPath;
    });
}
