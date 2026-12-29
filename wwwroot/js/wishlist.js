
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

        gvToast("Added to wishlist");
    }
    else {
        gvToast("Already in your wishlist");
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
