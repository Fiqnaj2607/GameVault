// GameVault page-specific code. No Razor directives inside JavaScript.
(() => {
document.addEventListener("DOMContentLoaded", function() {

            const cartButton =
                document.getElementById("detailsCartBtn");

            const wishlistButton =
                document.getElementById("detailsWishlistBtn");

            const gameId = Number(
                wishlistButton.dataset.gameId
            );

            // ADD TO CART
            cartButton.addEventListener("click", function() {

                if (this.disabled) return;

                if (typeof addToCart === "function") {
                    addToCart(gameId);
                    updateWishlistButton();
                }
            });

            // ADD TO WISHLIST
            wishlistButton.addEventListener("click", function() {

                if (typeof addToWishlist !== "function") {
                    return;
                }

                addToWishlist(gameId);
                updateWishlistButton();
            });

            // UPDATE WISHLIST BUTTON TEXT
            function updateWishlistButton() {

                const wishlist = JSON.parse(
                    localStorage.getItem(
                        "gamevault-wishlist"
                    ) || "[]"
                );

                wishlistButton.textContent =
                    wishlist.includes(gameId)
                        ? "In your wishlist"
                        : "Add to wishlist";
            }

            updateWishlistButton();
        });
})();
