
/* GAMEVAULT WISHLIST - NO DATABASE */

// Get saved wishlist
function getWishlist() {
    return JSON.parse(
        localStorage.getItem("gamevault-wishlist") || "[]"
    );
}

// Add a game to wishlist
function addToWishlist(gameId) {

    let wishlist = getWishlist();

    if (!wishlist.includes(gameId)) {

        wishlist.push(gameId);

        localStorage.setItem(
            "gamevault-wishlist",
            JSON.stringify(wishlist)
        );

        alert("Game added to Wishlist! ♡");
    }
    else {
        alert("This game is already in your Wishlist.");
    }
}

// Remove a game from wishlist
function removeFromWishlist(gameId) {

    let wishlist = getWishlist();

    wishlist = wishlist.filter(id => id !== gameId);

    localStorage.setItem(
        "gamevault-wishlist",
        JSON.stringify(wishlist)
    );
}

// Check whether a game is saved
function isInWishlist(gameId) {
    return getWishlist().includes(gameId);
}
