// Moving shelf of covers on the Home page.
//
// One number, "position", says which cover is in the middle. 2 means cover 2, and 2.5 means
// halfway between covers 2 and 3. Every cover is placed from that same number, so the covers
// always stay in order, however fast someone swipes.
(() => {
    const SECONDS_PER_GAME = 5;
    const SPEED = 6;            // how quickly the covers settle into place: higher is quicker

    const stage = document.querySelector("#gvShelf .gv-shelf-stage");
    if (!stage) return;

    const covers = [...stage.querySelectorAll("a")];
    const count = covers.length;
    if (count < 2) return;

    // Visitors who turned off animations on their device get no automatic movement.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let position = Math.min(2, count - 1);
    let target = position;      // the cover we are moving to, always a whole number
    let velocity = 0;           // covers per second
    let frame = 0;
    let lastTime = 0;
    let autoTimer;

    // ---------- drawing ----------
    const fadeEnd = Math.min(2.7, count / 2);
    const fadeStart = Math.min(2, fadeEnd - 0.4);

    function draw() {
        covers.forEach((cover, index) => {
            // Distance from the middle, going round the shorter way so the shelf never ends.
            let distance = (((index - position) % count) + count) % count;
            if (distance > count / 2) distance -= count;

            const away = Math.abs(distance);
            const shift = Math.sign(distance) * (30 * away + 48 * (1 - Math.exp(-1.79 * away)));
            const size = 0.4 + 0.6 * Math.pow(0.6667, away);
            const opacity = Math.min(1, Math.max(0, (fadeEnd - away) / (fadeEnd - fadeStart)));

            cover.style.transform = `translateX(${shift.toFixed(2)}%) scale(${size.toFixed(4)})`;
            cover.style.opacity = opacity.toFixed(3);
            cover.style.visibility = opacity > 0 ? "visible" : "hidden";
            cover.style.zIndex = Math.round(100 - away * 10);
        });
    }

    // ---------- picture behind the shelf ----------
    const pictures = [...document.querySelectorAll("#gvBackdrop img")];
    let pictureTimer;

    // A picture is only downloaded when its game is close to the middle, so the page opens quickly.
    function load(picture) {
        if (!picture.getAttribute("src")) picture.src = picture.dataset.src;
    }

    function showPicture() {
        const middle = ((target % count) + count) % count;
        pictures.forEach(picture => {
            const steps = Math.abs(picture.dataset.cover - middle);
            if (Math.min(steps, count - steps) <= 1) load(picture);
            // site.css fades between the pictures when "active" moves.
            picture.classList.toggle("active", Number(picture.dataset.cover) === middle);
        });
    }

    // ---------- movement ----------
    // A soft spring pulls "position" to "target". A new swipe only changes the target,
    // so the movement carries on from where it is instead of starting again.
    function animate(time) {
        const seconds = Math.min(0.05, (time - lastTime) / 1000);
        lastTime = time;

        const gap = position - target;
        const pull = velocity + SPEED * gap;
        const slow = Math.exp(-SPEED * seconds);
        position = target + (gap + pull * seconds) * slow;
        velocity = (velocity - SPEED * pull * seconds) * slow;

        if (Math.abs(position - target) < 0.001 && Math.abs(velocity) < 0.01) {
            position = target;
            velocity = 0;
            frame = 0;
        } else {
            frame = requestAnimationFrame(animate);
        }
        draw();
    }

    function goTo(cover) {
        target = cover;
        // Wait a moment, so swiping past several games shows only the last one's picture.
        clearTimeout(pictureTimer);
        pictureTimer = setTimeout(showPicture, 150);
        if (calm) {
            position = target;
            velocity = 0;
            draw();
        } else if (!frame) {
            lastTime = performance.now();
            frame = requestAnimationFrame(animate);
        }
        waitForNext();
    }

    function stop() {
        cancelAnimationFrame(frame);
        frame = 0;
        velocity = 0;
    }

    // ---------- automatic movement ----------
    let mouseOver = false;
    let keyboardOn = false;
    let pressed = false;

    function waitForNext() {
        clearTimeout(autoTimer);
        if (calm || mouseOver || keyboardOn || pressed) return;
        autoTimer = setTimeout(() => document.hidden ? waitForNext() : goTo(target + 1), SECONDS_PER_GAME * 1000);
    }

    // ---------- swiping with a finger or the mouse ----------
    const pixelsPerGame = () => stage.clientWidth * 0.245;   // the middle cover stays under the hand
    let lastX = 0;
    let dragged = false;
    let trail = [];             // the last few hand positions, to know how fast it was moving

    stage.addEventListener("pointerdown", event => {
        if (event.button !== 0 || !event.isPrimary) return;
        pressed = true;
        dragged = false;
        lastX = event.clientX;
        trail = [];
        stop();
        waitForNext();
    });

    window.addEventListener("pointermove", event => {
        if (!pressed || !event.isPrimary) return;
        if (event.buttons === 0) { release(); return; }      // the button was let go outside the window

        if (!dragged) {
            if (Math.abs(event.clientX - lastX) < 6) return;  // a shaky click is not a swipe
            dragged = true;
            lastX = event.clientX;
            stage.classList.add("dragging");
        }
        position -= (event.clientX - lastX) / pixelsPerGame();
        lastX = event.clientX;
        trail.push({ time: event.timeStamp, position });
        trail = trail.filter(point => event.timeStamp - point.time < 100);
        draw();
    });

    function release(event) {
        if (!pressed) return;
        pressed = false;
        stage.classList.remove("dragging");

        // A quick flick keeps going for up to three more covers.
        const first = trail[0];
        const last = trail[trail.length - 1];
        const stillMoving = event && last && event.timeStamp - last.time < 60 && last.time > first.time;
        velocity = stillMoving ? (last.position - first.position) / (last.time - first.time) * 1000 : 0;
        velocity = Math.max(-14, Math.min(14, velocity));
        goTo(Math.round(position + Math.max(-3, Math.min(3, velocity * 0.2))));
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);

    // Letting go after a swipe must not open the game under the mouse. A normal click still does.
    stage.addEventListener("click", event => {
        if (dragged) event.preventDefault();
        dragged = false;
    });
    stage.addEventListener("dragstart", event => event.preventDefault());

    // ---------- two-finger sideways swipe on a laptop touchpad ----------
    let wheelTimer;
    stage.addEventListener("wheel", event => {
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;   // normal page scrolling
        event.preventDefault();
        if (pressed) return;
        stop();
        clearTimeout(autoTimer);
        position += Math.max(-0.5, Math.min(0.5, event.deltaX / pixelsPerGame()));
        draw();
        clearTimeout(wheelTimer);
        const direction = Math.sign(event.deltaX);
        wheelTimer = setTimeout(() => goTo(Math.round(position + direction * 0.3)), 90);
    }, { passive: false });

    // ---------- wait while someone is looking or using the keyboard ----------
    stage.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") { mouseOver = true; waitForNext(); } });
    stage.addEventListener("pointerleave", () => { mouseOver = false; waitForNext(); });
    stage.addEventListener("focusin", event => { keyboardOn = event.target.matches(":focus-visible"); waitForNext(); });
    stage.addEventListener("focusout", () => { keyboardOn = false; waitForNext(); });
    stage.addEventListener("keydown", event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        goTo(target + (event.key === "ArrowRight" ? 1 : -1));
        covers[((target % count) + count) % count].focus({ preventScroll: true });
    });

    draw();
    showPicture();
    waitForNext();
})();
