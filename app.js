const lamp = document.getElementById('lamp');
const controls = document.getElementById('controls');
const toggleFullscreenBtn = document.getElementById('toggle-fullscreen');
const toggleWakeLockBtn = document.getElementById('toggle-wakelock');
const colorModeCheckbox = document.getElementById('color-mode');

let wakeLock = null;
let controlsTimeout;

// --- Wake Lock API ---
async function requestWakeLock() {
    try {
        if ('wakeLock' in navigator) {
            wakeLock = await navigator.wakeLock.request('screen');
            console.log('Wake Lock is active');
            toggleWakeLockBtn.classList.add('active');

            wakeLock.addEventListener('release', () => {
                console.log('Wake Lock was released');
                toggleWakeLockBtn.classList.remove('active');
                wakeLock = null;
            });
        }
    } catch (err) {
        console.error(`${err.name}, ${err.message}`);
    }
}

async function releaseWakeLock() {
    if (wakeLock) {
        await wakeLock.release();
        wakeLock = null;
    }
}

// Handle visibility change (re-aquire wake lock if page visible)
document.addEventListener('visibilitychange', async () => {
    if (wakeLock !== null && document.visibilityState === 'visible') {
        await requestWakeLock();
    }
});

toggleWakeLockBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent controls toggle
    if (wakeLock) {
        releaseWakeLock();
    } else {
        requestWakeLock();
    }
});

// --- Fullscreen API ---
toggleFullscreenBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log(`Error attempting to enable full-screen mode: ${err.message}`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
});

document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
        toggleFullscreenBtn.classList.add('active');
    } else {
        toggleFullscreenBtn.classList.remove('active');
    }
});

// --- UI Controls ---
function showControls() {
    controls.classList.add('visible');
    resetControlsTimeout();
}

function hideControls() {
    controls.classList.remove('visible');
}

function resetControlsTimeout() {
    clearTimeout(controlsTimeout);
    controlsTimeout = setTimeout(hideControls, 3000); // Hide after 3 seconds of inactivity
}

// Toggle controls on click/tap
document.body.addEventListener('click', () => {
    if (controls.classList.contains('visible')) {
        // If clicking on controls proper, do nothing (handled by propagation stops)
        // If clicking outside controls (on the lamp/body), toggle logic:
        // Actually, let's keep it simple: any click resets timeout or shows controls
        showControls();
    } else {
        showControls();
    }
});

// Prevent overlay clicks from immediately hiding functionality (buttons already stop propagation, but the container shouldn't)
controls.addEventListener('click', (e) => {
    resetControlsTimeout();
    e.stopPropagation(); // Don't trigger the body click
});

// --- Color Mode ---
colorModeCheckbox.addEventListener('change', (e) => {
    if (e.target.checked) {
        lamp.classList.add('warm');
    } else {
        lamp.classList.remove('warm');
    }
});

// --- Initialization ---
const startScreen = document.getElementById('start-screen');
const startBtn = document.getElementById('start-btn');

startBtn.addEventListener('click', async () => {
    // Hide start screen
    startScreen.classList.add('hidden');

    // Request Wake Lock
    await requestWakeLock();

    // Request Fullscreen
    if (!document.fullscreenElement) {
        try {
            await document.documentElement.requestFullscreen();
        } catch (err) {
            console.log('Fullscreen denied or not supported');
        }
    }

    // Show controls briefly then hide
    showControls();
});

// Initialize
// controls are hidden by default via CSS logic (opacity 0) if we remove 'visible' class from HTML
