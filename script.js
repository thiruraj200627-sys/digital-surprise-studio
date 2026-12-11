
let currentBirthday = null;

function openBirthday() {
    document.getElementById("birthday").scrollIntoView({
        behavior: "smooth"
    });
}

function comingSoon(type) {
    alert(type + " Surprise is coming soon! ❤️");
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

                const context = canvas.getContext("2d");
                context.drawImage(image, 0, 0, width, height);

                resolve(canvas.toDataURL("image/jpeg", 0.5));
            };

            image.onerror = reject;
            image.src = reader.result;
        };

        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function renderBirthday(data) {
    const photoHTML = data.photo
        ? `<img src="${data.photo}" class="birthday-photo" alt="Birthday photo">`
        : "";

    document.getElementById("birthdayResult").innerHTML = `
        <div class="birthday-card" id="birthdayCard">
            <div class="birthday-emoji">🎂🎉🎈</div>
            ${photoHTML}
            <h2>Happy Birthday, ${escapeHTML(data.name)}! ❤️</h2>
            <p>${escapeHTML(data.message)}</p>
            <div class="birthday-emoji">🎁✨💖</div>
        </div>
    `;
}

async function createBirthday() {
    const name = document.getElementById("personName").value.trim();
    const message = document.getElementById("birthdayMessage").value.trim();
    const photo = document.getElementById("birthdayPhoto").files[0];

    if (!name || !message) {
        alert("Please enter a name and birthday message!");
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

    currentBirthday = {
        name: name,
        message: message,
        photo: photoData
    };

    renderBirthday(currentBirthday);

    document.getElementById("actions").style.display = "block";
}

function downloadBirthday() {
    const card = document.getElementById("birthdayCard");

    if (!card) {
        alert("Create your birthday card first!");
        return;
    }

    html2canvas(card).then(canvas => {
        const link = document.createElement("a");
        link.download = "Birthday-Surprise.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    }).catch(() => {
        alert("Download failed. Please try again.");
    });
}

function generateShareLink() {
    if (!currentBirthday) {
        alert("Create your birthday card first!");
        return;
    }

    try {
        const json = JSON.stringify(currentBirthday);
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
            typeof data.name !== "string" ||
            typeof data.message !== "string" ||
            (data.photo && !data.photo.startsWith("data:image/"))
        ) {
            throw new Error("Invalid surprise data");
        }

        currentBirthday = data;

        renderBirthday(data);

        document.getElementById("birthdayForm").style.display = "none";
        document.getElementById("actions").style.display = "none";

        document.getElementById("birthday").scrollIntoView();
    } catch (error) {
        alert("This surprise link is invalid or damaged.");
    }
});
