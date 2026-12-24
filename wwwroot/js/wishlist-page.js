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

            const item = document.createElement("div");
            item.className = "gv-wishlist-item";

            // GAME COVER
            const cover = document.createElement("div");
            cover.className = "gv-wishlist-cover";

            if (game.imageUrl) {
                const img = document.createElement("img");
                img.src = game.imageUrl;
                img.alt = game.title;
                cover.appendChild(img);
            } else {
                cover.textContent = "🎮";
            }

            // INFORMATION
            const info = document.createElement("div");
            info.className = "gv-wishlist-info";

            const title = document.createElement("h4");
            title.textContent = game.title;

            const genre = document.createElement("p");
            genre.textContent = game.genre;

            const price = document.createElement("strong");
            price.textContent =
                "RM " + game.price.toFixed(2);

            const details = document.createElement("a");
            details.href = "/Games/Details/" + game.id;
            details.className = "gv-wishlist-details";
            details.textContent = "View Details";

            info.append(title, genre, price, details);

            // BUTTONS
            const buttons = document.createElement("div");
            buttons.className = "gv-wishlist-buttons";

            const addButton = document.createElement("button");
            addButton.type = "button";
            addButton.className = "gv-wishlist-add-btn";
            addButton.textContent = "Add to Cart";

            
addButton.addEventListener("click", () => {

    // Add game to cart and remove from wishlist
    addToCart(game.id);

    // Refresh wishlist display immediately
    displayWishlist();
});


            const removeButton =
                document.createElement("button");

            removeButton.type = "button";
            removeButton.className = "gv-wishlist-remove-btn";
            removeButton.textContent = "♡ Remove";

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

    document.getElementById("wishlistCheckoutBtn")
        .addEventListener("click", function (event) {

            const cart = JSON.parse(
                localStorage.getItem("gamevault-cart") || "[]"
            );

            if (cart.length === 0) {
                event.preventDefault();
                alert("Please add a game to your cart first.");
            }
        });

    displayWishlist();
})();
