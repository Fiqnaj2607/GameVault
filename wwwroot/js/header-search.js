// Header search: shows matching games while someone types.
// The matching is done on the server by GamesController.Suggest, which returns ready-made HTML.
(() => {
    const form = document.getElementById("headerSearch");
    if (!form) return;

    const input = form.querySelector("input");
    const list = document.getElementById("headerSearchResults");
    let timer;
    let request;

    function close() {
        clearTimeout(timer);
        request?.abort();
        list.hidden = true;
        input.setAttribute("aria-expanded", "false");
    }

    async function search() {
        const typed = input.value.trim();
        if (!/[\p{L}\p{N}]/u.test(typed)) { close(); return; }

        request?.abort();                       // forget the answer to the previous letters
        request = new AbortController();
        try {
            const response = await fetch(`${form.dataset.suggest}?search=${encodeURIComponent(typed)}`, { signal: request.signal });
            if (!response.ok) { close(); return; }
            list.innerHTML = await response.text();
            list.hidden = false;
            input.setAttribute("aria-expanded", "true");
        } catch (error) {
            if (error.name !== "AbortError") close();
        }
    }

    // Wait until the typing pauses for a moment, so not every letter asks the server.
    input.addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(search, 180);
    });
    input.addEventListener("focus", () => { if (list.hidden && input.value.trim()) search(); });

    // Up and down arrows move through the list, and Escape closes it.
    form.addEventListener("keydown", event => {
        if (event.key === "Escape") { input.focus(); close(); return; }
        if (list.hidden || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
        event.preventDefault();
        const stops = [input, ...list.querySelectorAll("a")];
        const next = stops.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : -1);
        stops[(next + stops.length) % stops.length].focus();
    });

    form.addEventListener("submit", event => { if (!input.value.trim()) event.preventDefault(); });
    document.addEventListener("pointerdown", event => { if (!form.contains(event.target)) close(); });
    form.addEventListener("focusout", event => { if (event.relatedTarget && !form.contains(event.relatedTarget)) close(); });
})();
