// GameVault customer checkout (browser-only demo).
// Keep payment/order validation on the server when SQL/backend is added.
(() => {
    "use strict";

    const byId = (id) => document.getElementById(id);
    const readStorage = (key, fallback) => {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw) ?? fallback;
        } catch {
            return fallback;
        }
    };
    const money = (amount) => `RM ${Number(amount).toFixed(2)}`;

    const form = byId("gvCheckoutForm");
    const errorBox = byId("checkoutError");
    const stateInput = byId("shipState");
    const productHost = byId("checkoutProducts");
    const catalogNode = byId("checkoutCatalog");
    if (!form || !errorBox || !stateInput || !productHost || !catalogNode) return;

    let catalog;
    try {
        catalog = JSON.parse(catalogNode.textContent || "[]");
    } catch {
        catalog = [];
    }
    if (!Array.isArray(catalog)) catalog = [];

    const cartIds = readStorage("gamevault-cart", []);
    const quantities = readStorage("gamevault-cart-quantities", {});
    const ids = Array.isArray(cartIds)
        ? [...new Set(cartIds.map(Number).filter(Number.isInteger))]
        : [];

    const items = catalog
        .filter((game) => ids.includes(game.id))
        .map((game) => {
            const storedQuantity = Number(quantities?.[game.id]);
            return {
                id: game.id,
                title: game.title,
                imageUrl: game.imageUrl,
                platform: game.platform,
                productFormat: game.productFormat || "Physical Disc",
                unitPrice: Number(game.price),
                stockQuantity: Number(game.stockQuantity),
                quantity: Number.isInteger(storedQuantity) && storedQuantity > 0 ? storedQuantity : 1
            };
        });

    const validCart = items.length > 0 && items.length === ids.length &&
        items.every((item) => Number.isFinite(item.unitPrice) &&
            item.unitPrice >= 0 && item.stockQuantity > 0 &&
            item.quantity <= item.stockQuantity);

    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    byId("checkoutEmpty").hidden = items.length > 0;
    form.hidden = items.length === 0;
    productHost.replaceChildren();

    for (const item of items) {
        const row = document.createElement("div");
        row.className = "gv-checkout-game";
        const cover = document.createElement("div");
        cover.className = "gv-cover";
        const img = document.createElement("img");
        img.src = item.imageUrl;
        img.alt = `${item.title} cover, ${item.platform}`;
        cover.append(img);
        const info = document.createElement("div");
        const name = document.createElement("h3");
        name.textContent = item.title;
        const meta = document.createElement("p");
        meta.textContent = `${item.platform}, quantity ${item.quantity}`;
        info.append(name, meta);
        const price = document.createElement("span");
        price.className = "gv-price";
        price.textContent = money(item.unitPrice * item.quantity);
        row.append(cover, info, price);
        productHost.append(row);
    }

    byId("checkoutCount").textContent = String(itemCount);
    byId("checkoutSubtotal").textContent = money(subtotal);

    function shippingCost() {
        if (!stateInput.value) return null;
        return ["Sabah", "Sarawak", "W.P. Labuan"].includes(stateInput.value) ? 18 : 10;
    }

    function renderTotal() {
        const shipping = shippingCost();
        byId("checkoutShipping").textContent = shipping === null ? "Select a state" : money(shipping);
        byId("checkoutTotal").textContent = shipping === null
            ? `${money(subtotal)} + delivery`
            : money(subtotal + shipping);
    }

    function showError(message) {
        errorBox.textContent = message;
        errorBox.hidden = false;
    }

    stateInput.addEventListener("change", renderTotal);
    renderTotal();

    if (!validCart && items.length > 0) {
        showError("Your cart contains unavailable items or quantities exceeding stock. Please return to your cart.");
    }
    byId("placeOrderBtn").disabled = !validCart;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        errorBox.hidden = true;
        if (!validCart) return showError("Please update your cart before placing an order.");
        if (!form.checkValidity()) { form.reportValidity(); return; }
        const field = (id) => byId(id).value.trim();
        const phone = field("shipPhone");
        if (!/^[+0-9 ()-]{9,20}$/.test(phone)) return showError("Please enter a valid phone number.");
        if (shippingCost() === null) return showError("Please select a delivery state.");
        const payment = form.querySelector('input[name="payment"]:checked');
        const payload = {
            items: items.map(item => ({ id: item.id, quantity: item.quantity })),
            paymentMethod: payment ? payment.value : "Online Banking (Demo)",
            shippingAddress: {
                name: field("shipName"), phone,
                email: field("shipEmail"), address: field("shipAddress"),
                postcode: field("shipPostcode"), city: field("shipCity"),
                state: stateInput.value, country: "Malaysia", notes: field("shipNotes")
            }
        };
        const button = byId("placeOrderBtn");
        button.disabled = true;
        try {
            const response = await fetch("/Cart/PlaceOrder", {
                method: "POST", credentials: "same-origin",
                headers: { "Content-Type": "application/json", "RequestVerificationToken": form.querySelector('input[name="__RequestVerificationToken"]').value },
                body: JSON.stringify(payload)
            });
            if (response.redirected && response.url.includes("/Account/Login")) {
                window.location.href = response.url; return;
            }
            const result = await response.json();
            if (!response.ok) { showError(result.error || "Checkout failed. Please try again."); return; }
            localStorage.setItem("gamevault-cart", "[]");
            localStorage.setItem("gamevault-cart-quantities", "{}");
            form.hidden = true;
            byId("checkoutEmpty").hidden = true;
            byId("checkoutSuccess").hidden = false;
            byId("successOrderId").textContent = result.id;
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch { showError("Could not connect to the server. Check that GameVault is running."); }
        finally { button.disabled = false; }
    });
})();
