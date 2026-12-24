
function addToCart(gameId) {

    gameId = Number(gameId);

    // Get current cart
    let cart = JSON.parse(
        localStorage.getItem("gamevault-cart") || "[]"
    );

    // Add game to cart if not already there
    if (!cart.includes(gameId)) {
        cart.push(gameId);

        localStorage.setItem(
            "gamevault-cart",
            JSON.stringify(cart)
        );
    }

    // Get current wishlist
    let wishlist = JSON.parse(
        localStorage.getItem("gamevault-wishlist") || "[]"
    );

    // Remove the game from wishlist
    wishlist = wishlist.filter(id => id !== gameId);

    localStorage.setItem(
        "gamevault-wishlist",
        JSON.stringify(wishlist)
    );

    alert("Game added to Cart and removed from Wishlist!");
}
