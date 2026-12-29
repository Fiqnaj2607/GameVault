// GameVault page-specific code. No Razor directives inside JavaScript.
(() => {
(() => {
            // Keep the original array of IDs, so existing Add to Cart and Wishlist work.
            // A separate object stores quantities until the database/cart backend is ready.
            const catalog = JSON.parse(document.getElementById("cartCatalog").textContent || "[]");
            const cartKey = "gamevault-cart";
            const quantityKey = "gamevault-cart-quantities";
            const money = amount => `RM ${Number(amount).toFixed(2)}`;

            const itemsHost = document.getElementById("cartItems");
            const emptyCart = document.getElementById("emptyCart");
            const checkoutBtn = document.getElementById("checkoutBtn");

            function readStorage(key, fallback) {
                try {
                    const value = JSON.parse(localStorage.getItem(key));
                    return value ?? fallback;
                } catch {
                    return fallback;
                }
            }

            function getCartIds() {
                const raw = readStorage(cartKey, []);
                return Array.isArray(raw)
                    ? [...new Set(raw.map(Number).filter(Number.isInteger))]
                    : [];
            }

            function getQuantities() {
                const stored = readStorage(quantityKey, {});
                return stored && typeof stored === "object" && !Array.isArray(stored)
                    ? stored : {};
            }

            function saveCart(ids, quantities) {
                localStorage.setItem(cartKey, JSON.stringify(ids));
                localStorage.setItem(quantityKey, JSON.stringify(quantities));
            }

            function addText(tag, text, className) {
                const el = document.createElement(tag);
                el.textContent = text;
                if (className) el.className = className;
                return el;
            }

            function renderCart() {
                const ids = getCartIds();
                const quantities = getQuantities();
                const selected = catalog.filter(g => ids.includes(g.id));

                itemsHost.replaceChildren();
                emptyCart.hidden = selected.length > 0;
                document.getElementById("cartLayout").hidden = selected.length === 0;

                let subtotal = 0;
                let count = 0;
                let allAvailable = selected.length > 0;

                selected.forEach(game => {
                    const stock = Math.max(0, Number(game.stockQuantity) || 0);
                    const requested = Number(quantities[game.id]);
                    const quantity = Math.min(
                        Math.max(Number.isInteger(requested) ? requested : 1, 1),
                        Math.max(1, stock)
                    );
                    quantities[game.id] = quantity;

                    const card = document.createElement("article");
                    card.className = "gv-item";

                    const cover = document.createElement("a");
                    cover.className = "gv-cover";
                    cover.href = `/Games/Details/${game.id}`;
                    if (game.imageUrl) {
                        const img = document.createElement("img");
                        img.src = game.imageUrl;
                        img.alt = `${game.title} cover, ${game.platform}`;
                        img.onerror = () => { cover.replaceChildren(addText("span", "No cover yet", "gv-cover-empty")); };
                        cover.append(img);
                    } else {
                        cover.append(addText("span", "No cover yet", "gv-cover-empty"));
                    }

                    const info = document.createElement("div");
                    info.append(addText("h3", game.title));
                    const meta = document.createElement("p");
                    meta.className = "gv-card-meta";
                    meta.append(addText("span", game.platform, "gv-tag"), ` ${game.productFormat || "Physical Disc"}`);
                    info.append(meta);
                    if (stock <= 5) {
                        info.append(addText("span", stock > 0 ? `Only ${stock} left` : "Out of stock",
                            stock > 0 ? "gv-stock low" : "gv-stock out"));
                        info.append(document.createElement("br"));
                    }

                    const controls = document.createElement("div");
                    controls.className = "gv-cart-quantity";
                    const minus = addText("button", "−");
                    minus.type = "button";
                    minus.setAttribute("aria-label", `Decrease quantity of ${game.title}`);
                    minus.disabled = quantity <= 1 || stock === 0;
                    const current = addText("output", String(quantity));
                    current.setAttribute("aria-label", `Quantity of ${game.title}`);
                    const plus = addText("button", "+");
                    plus.type = "button";
                    plus.setAttribute("aria-label", `Increase quantity of ${game.title}`);
                    plus.disabled = quantity >= stock;

                    minus.addEventListener("click", () => changeQuantity(game.id, quantity - 1));
                    plus.addEventListener("click", () => changeQuantity(game.id, quantity + 1));
                    controls.append(minus, current, plus);
                    info.append(controls);

                    const right = document.createElement("div");
                    right.className = "gv-item-side gv-cart-line";
                    right.append(addText("strong", money(game.price * quantity)));
                    const remove = addText("button", "Remove", "gv-link-btn");
                    remove.type = "button";
                    remove.setAttribute("aria-label", `Remove ${game.title} from cart`);
                    remove.addEventListener("click", () => removeGame(game.id));
                    right.append(remove);

                    card.append(cover, info, right);
                    itemsHost.append(card);

                    if (stock === 0) allAvailable = false;
                    subtotal += Number(game.price) * quantity;
                    count += quantity;
                });

                // Keep quantities aligned with actual cart entries.
                const validIds = selected.map(game => game.id);
                Object.keys(quantities).forEach(key => {
                    if (!validIds.includes(Number(key))) delete quantities[key];
                });
                saveCart(validIds, quantities);

                document.getElementById("cartItemCount").textContent = count;
                document.getElementById("cartSubtotal").textContent = money(subtotal);
                document.getElementById("cartTotal").textContent = money(subtotal);
                checkoutBtn.setAttribute("aria-disabled", String(!allAvailable));
            }

            function changeQuantity(gameId, next) {
                const game = catalog.find(g => g.id === gameId);
                if (!game) return;
                const stock = Math.max(0, Number(game.stockQuantity) || 0);
                if (next < 1 || next > stock) return;
                const quantities = getQuantities();
                quantities[gameId] = next;
                localStorage.setItem(quantityKey, JSON.stringify(quantities));
                renderCart();
            }

            function removeGame(gameId) {
                const ids = getCartIds().filter(id => id !== gameId);
                const quantities = getQuantities();
                delete quantities[gameId];
                saveCart(ids, quantities);
                renderCart();
            }

            checkoutBtn.addEventListener("click", event => {
                if (checkoutBtn.getAttribute("aria-disabled") === "true") {
                    event.preventDefault();
                    gvToast("Remove the out-of-stock games before checkout.");
                }
            });

            renderCart();
        })();
})();
