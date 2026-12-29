// GameVault page-specific code. No Razor directives inside JavaScript.
(() => {
document.addEventListener("DOMContentLoaded", function() {
            const cards = document.querySelectorAll(".gv-library-item");
            const filters = document.querySelectorAll(".gv-library-filter");
            const emptyLibrary = document.getElementById("emptyLibrary");
            const noMatching = document.getElementById("noMatchingGames");
            const modal = document.getElementById("gameLibraryModal");
            const wishlistBtn = document.getElementById("libraryWishlistBtn");
            let selectedGenre = "All";
            let currentGameId = null;

            function readIds(key) {
                try {
                    const ids = JSON.parse(localStorage.getItem(key) || "[]");
                    return Array.isArray(ids) ? ids.map(Number).filter(Number.isFinite) : [];
                } catch {
                    return [];
                }
            }

            // The server only sends this account's games, so this just applies the genre filter.
            function displayLibrary() {
                let visibleCount = 0;

                cards.forEach(card => {
                    card.hidden = !(selectedGenre === "All" || card.dataset.genre === selectedGenre);
                    if (!card.hidden) visibleCount++;
                });

                emptyLibrary.hidden = cards.length > 0;
                noMatching.hidden = cards.length === 0 || visibleCount > 0;
                filters.forEach(btn => {
                    btn.classList.toggle("active", btn.dataset.genre === selectedGenre);
                });
            }

            filters.forEach(btn => btn.addEventListener("click", function() {
                selectedGenre = this.dataset.genre;
                displayLibrary();
            }));

            function updateHeart() {
                const saved = currentGameId !== null &&
                    readIds("gamevault-wishlist").includes(currentGameId);
                wishlistBtn.textContent = saved ? "Remove from wishlist" : "Add to wishlist";
                wishlistBtn.setAttribute("aria-pressed", String(saved));
            }

            modal.addEventListener("show.bs.modal", function(event) {
                const button = event.relatedTarget;
                if (!button) return;
                const id = Number(button.dataset.id);
                currentGameId = id;
                document.getElementById("libraryModalTitle").textContent = button.dataset.title || "";
                document.getElementById("libraryModalGenre").textContent = button.dataset.genre || "";
                document.getElementById("libraryModalPlatform").textContent = button.dataset.platform || "";
                document.getElementById("libraryModalFormat").textContent = button.dataset.format || "Physical Disc";
                document.getElementById("libraryModalDescription").textContent = button.dataset.description || "";

                const cover = document.getElementById("libraryModalCover");
                cover.hidden = !button.dataset.image;
                cover.src = button.dataset.image || "";
                cover.alt = `${button.dataset.title} cover, ${button.dataset.platform}`;
                updateHeart();
            });

            wishlistBtn.addEventListener("click", function() {
                if (currentGameId === null) return;
                let wishlist = readIds("gamevault-wishlist");
                wishlist = wishlist.includes(currentGameId)
                    ? wishlist.filter(id => id !== currentGameId)
                    : [...wishlist, currentGameId];
                localStorage.setItem("gamevault-wishlist", JSON.stringify(wishlist));
                updateHeart();
            });

            displayLibrary();
        });
})();
