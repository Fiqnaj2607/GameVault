// Runs on every page: theme switch and short messages.

document.addEventListener("DOMContentLoaded", function () {

    const html = document.documentElement;
    const themeButton = document.getElementById("themeToggle");

    function applyTheme(theme) {
        html.setAttribute("data-bs-theme", theme);
        // Every element marked data-gv-logo, plus the navigation logo, follows the theme.
        document.querySelectorAll("#gameVaultLogo, [data-gv-logo]").forEach(logo => {
            logo.src = theme === "dark" ? "/images/logo-mark-dark.png" : "/images/logo-mark-light.png";
        });
        localStorage.setItem("gamevault-theme", theme);
    }

    applyTheme(localStorage.getItem("gamevault-theme") === "light" ? "light" : "dark");

    if (themeButton) {
        themeButton.addEventListener("click", function () {
            applyTheme(html.getAttribute("data-bs-theme") === "dark" ? "light" : "dark");
        });
    }
});

// Shows a short message in the corner instead of a browser alert box.
let gvToastTimer;
function gvToast(message) {
    const toast = document.getElementById("gvToast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(gvToastTimer);
    gvToastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
