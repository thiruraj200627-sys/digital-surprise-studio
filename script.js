
let currentSurprise = null;

const surpriseSettings = {
    Birthday: {
        title: "Create a Birthday Surprise 🎂",
        description: "Make their birthday unforgettable.",
        heading: "Happy Birthday,",
        emoji: "🎂🎉🎈",
        ending: "🎁✨💖",
        theme: "birthday-theme",
        photoLabel: "Birthday photo"
    },

    Love: {
        title: "Create a Love Surprise ❤️",
        description: "Turn your feelings into a beautiful surprise.",
        heading: "A Special Message For",
        emoji: "❤️🌹💕",
        ending: "💌💖✨",
        theme: "love-theme",
        photoLabel: "Special photo"
    },

    Friendship: {
        title: "Create a Best Friend Surprise 🫂",
        description: "Celebrate the friendship that means everything.",
        heading: "To My Amazing Friend,",
        emoji: "🫂🥰🌟",
        ending: "💛🎉✨",
        theme: "friendship-theme",
        photoLabel: "Friendship photo"
    }
};

function openSurprise(type) {
    currentSurprise = null;

    document.getElementById("personName").value = "";
    document.getElementById("surpriseMessage").value = "";
    document.getElementById("surprisePhoto").value = "";
    document.getElementById("surpriseResult").innerHTML = "";
    document.getElementById("shareLink").value = "";
    document.getElementById("actions").style.display = "none";
    document.getElementById("surpriseForm").style.display = "block";

    document.getElementById("creatorTitle").textContent =
        surpriseSettings[type].title;

    document.getElementById("creatorDescription").textContent =
        surpriseSettings[type].description;

    document.getElementById("creator").scrollIntoView({
        behavior: "smooth"
    });

    document.getElementById("creator").dataset.type = type;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function compressPhoto(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = function () {
            const image = new Image();

            image.onload = function () {
                const canvas = document.createElement("canvas");
                const maxSize = 450;

                let width = image.width;
                let height = image.height;

                if (width > height && width > maxSize) {
                    height = height * maxSize / width;
                    width = maxSize;
                } else if (height > maxSize) {
                    width = width * maxSize / height;
                    height = maxSize;
                }

                canvas.width = width;
                canvas.height = height;

                canvas.getContext("2d").drawImage(
                    image, 0, 0, width, height
                );

                resolve(canvas.toDataURL("image/jpeg", 0.5));
            };

            image.onerror = reject;
            image.src = reader.result;
        };

        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function renderSurprise(data) {
    const settings = surpriseSettings[data.type];

    if (!settings) {
        throw new Error("Unknown surprise type");
    }

    const photoHTML = data.photo
        ? `<img src="${data.photo}" class="surprise-photo" alt="${settings.photoLabel}">`
        : "";

    document.getElementById("surpriseResult").innerHTML = `
        <div class="surprise-result-card ${settings.theme}" id="surpriseCard">
            <div class="result-emoji">${settings.emoji}</div>
            ${photoHTML}
            <h2>${settings.heading} ${escapeHTML(data.name)} ❤️</h2>
            <p>${escapeHTML(data.message)}</p>
            <div class="result-emoji">${settings.ending}</div>
        </div>
    `;
}

async function createSurprise() {
    const type = document.getElementById("creator").dataset.type;
    const name = document.getElementById("personName").value.trim();
    const message = document.getElementById("surpriseMessage").value.trim();
    const photo = document.getElementById("surprisePhoto").files[0];

    if (!type || !surpriseSettings[type]) {
        alert("Please choose a surprise category first.");
        return;
    }

    if (!name || !message) {
        alert("Please enter a name and personal message!");
        return;
    }

    let photoData = "";

    if (photo) {
        if (!photo.type.startsWith("image/")) {
            alert("Please select an image file.");
            return;
        }

        try {
            photoData = await compressPhoto(photo);
        } catch (error) {
            alert("Could not process this photo. Please try another.");
            return;
        }
    }

    currentSurprise = {
        type: type,
        name: name,
        message: message,
        photo: photoData
    };

    renderSurprise(currentSurprise);

    document.getElementById("actions").style.display = "block";
}

function downloadSurprise() {
    const card = document.getElementById("surpriseCard");

    if (!card) {
        alert("Create your surprise first!");
        return;
    }

    html2canvas(card).then(canvas => {
        const link = document.createElement("a");
        link.download = currentSurprise.type + "-Surprise.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    }).catch(() => {
        alert("Download failed. Please try again.");
    });
}

function generateShareLink() {
    if (!currentSurprise) {
        alert("Create your surprise first!");
        return;
    }

    try {
        const json = JSON.stringify(currentSurprise);
        const encoded = btoa(unescape(encodeURIComponent(json)));

        const link = window.location.origin +
            window.location.pathname +
            "#surprise=" + encoded;

        document.getElementById("shareLink").value = link;
    } catch (error) {
        alert("Could not create the link. Try a smaller photo.");
    }
}

async function copyShareLink() {
    const input = document.getElementById("shareLink");

    if (!input.value) {
        alert("Generate your surprise link first!");
        return;
    }

    try {
        await navigator.clipboard.writeText(input.value);
        alert("Surprise link copied! ❤️");
    } catch (error) {
        input.select();
        alert("Please copy the selected link manually.");
    }
}

window.addEventListener("DOMContentLoaded", function () {
    const hash = window.location.hash;

    if (!hash.startsWith("#surprise=")) {
        return;
    }

    try {
        const encoded = hash.substring("#surprise=".length);
        const json = decodeURIComponent(atob(encoded));
        const data = JSON.parse(json);

        if (
            !surpriseSettings[data.type] ||
            typeof data.name !== "string" ||
            typeof data.message !== "string" ||
            (data.photo && !data.photo.startsWith("data:image/"))
        ) {
            throw new Error("Invalid surprise data");
        }

        currentSurprise = data;

        renderSurprise(data);

        document.getElementById("creatorTitle").textContent =
            surpriseSettings[data.type].title;

        document.getElementById("creatorDescription").textContent =
            surpriseSettings[data.type].description;

        document.getElementById("surpriseForm").style.display = "none";
        document.getElementById("actions").style.display = "none";

        document.getElementById("creator").scrollIntoView();

    } catch (error) {
        alert("This surprise link is invalid or damaged.");
    }
});
