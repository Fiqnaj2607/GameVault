// GameVault page-specific code. No Razor directives inside JavaScript.
(() => {
const wishlistGames =
        JSON.parse(document.getElementById("wishlistCatalog").textContent || "[]");

    // =================================
    // GET SAVED WISHLIST
    // =================================

    function getSavedWishlist() {
        return JSON.parse(
            localStorage.getItem("gamevault-wishlist") || "[]"
        );
    }

    // =================================
    // DISPLAY WISHLIST
    // =================================

    function displayWishlist() {

        const saved = getSavedWishlist();

        const games = wishlistGames.filter(game =>
            saved.includes(game.id)
        );

        const container =
            document.getElementById("wishlistItems");

        const empty =
            document.getElementById("emptyWishlist");

        const actions =
            document.getElementById("wishlistActions");

        container.replaceChildren();

        empty.hidden = games.length > 0;
        actions.hidden = games.length === 0;

        games.forEach(game => {

            const item = document.createElement("article");
            item.className = "gv-item";

            // GAME COVER
            const cover = document.createElement("a");
            cover.className = "gv-cover";
            cover.href = "/Games/Details/" + game.id;

            if (game.imageUrl) {
                const img = document.createElement("img");
                img.src = game.imageUrl;
                img.alt = `${game.title} cover, ${game.platform}`;
                cover.appendChild(img);
            }

            // INFORMATION
            const info = document.createElement("div");

            const title = document.createElement("h3");
            const link = document.createElement("a");
            link.href = "/Games/Details/" + game.id;
            link.textContent = game.title;
            title.append(link);

            const meta = document.createElement("p");
            meta.className = "gv-card-meta";
            const tag = document.createElement("span");
            tag.className = "gv-tag";
            tag.textContent = game.platform;
            meta.append(tag, " " + game.genre);

            const price = document.createElement("span");
            price.className = "gv-price";
            price.textContent = "RM " + game.price.toFixed(2);

            info.append(title, meta, price);

            // BUTTONS
            const buttons = document.createElement("div");
            buttons.className = "gv-item-side";

            const addButton = document.createElement("button");
            addButton.type = "button";
            addButton.className = "gv-btn gv-btn-primary gv-btn-small";
            addButton.textContent = game.stockQuantity > 0 ? "Add to cart" : "Out of stock";
            addButton.disabled = game.stockQuantity <= 0;
            addButton.addEventListener("click", () => {
                // Adds to the cart and removes it from the wishlist, then redraws this page
                addToCart(game.id);
                displayWishlist();
            });

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "gv-btn gv-btn-quiet gv-btn-small";
            removeButton.textContent = "Remove";
            removeButton.addEventListener("click", () => {
                removeWishlistGame(game.id);
            });

            buttons.append(addButton, removeButton);
            item.append(cover, info, buttons);
            container.appendChild(item);
        });
    }

    // =================================
    // REMOVE GAME FROM WISHLIST
    // =================================

    function removeWishlistGame(gameId) {

        let wishlist = getSavedWishlist();

        wishlist = wishlist.filter(id => id !== gameId);

        localStorage.setItem(
            "gamevault-wishlist",
            JSON.stringify(wishlist)
        );

        displayWishlist();
    }

    displayWishlist();
})();
