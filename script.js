function selectSurprise(type) {
    if (type === "Birthday") {
        document.getElementById("birthday").scrollIntoView({
            behavior: "smooth"
        });
    } else {
        alert("You selected: " + type + " Surprise! ❤️");
    }
}
function createBirthday() {
    const name = document.getElementById("personName").value;
    const message = document.getElementById("birthdayMessage").value;
    const photo = document.getElementById("birthdayPhoto").files[0];

    if (name.trim() === "" || message.trim() === "") {
        alert("Please enter a name and birthday message!");
        return;
    }

    const photoHTML = photo
        ? `<img src="${URL.createObjectURL(photo)}" class="birthday-photo" alt="Birthday photo">`
        : "";

    document.getElementById("birthdayResult").innerHTML = `
        <div class="birthday-card">
            <div class="birthday-emoji">🎂🎉🎈</div>
            ${photoHTML}
            <h2>Happy Birthday, ${escapeHTML(name)}! ❤️</h2>
            <p>${escapeHTML(message)}</p>
            <div class="birthday-emoji">🎁✨💖</div>
        </div>
    `;
    document.getElementById("downloadButton").style.display = "inline-block";
    document.getElementById("shareArea").style.display = "block";
}

function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}
function downloadBirthday() {
    const card = document.querySelector(".birthday-card");

    html2canvas(card).then(canvas => {
        const link = document.createElement("a");
        link.download = "Birthday-Surprise.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
}
function generateShareLink() {
    const name = document.getElementById("personName").value;
    const message = document.getElementById("birthdayMessage").value;

    const data = {
        name: name,
        message: message
    };

    const encoded = btoa(encodeURIComponent(JSON.stringify(data)));

    const link = window.location.origin + window.location.pathname +
        "?surprise=" + encodeURIComponent(encoded);

    document.getElementById("shareLink").value = link;
}

function copyShareLink() {
    const link = document.getElementById("shareLink");

    if (!link.value) {
        alert("Generate your surprise link first!");
        return;
    }

    navigator.clipboard.writeText(link.value)
        .then(() => alert("Surprise link copied! ❤️"))
        .catch(() => alert("Please copy the link manually."));
}
window.addEventListener("DOMContentLoaded", function () {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get("surprise");

    if (!encoded) return;

    try {
        const data = JSON.parse(
            decodeURIComponent(atob(encoded))
        );

        document.getElementById("birthdayResult").innerHTML = `
            <div class="birthday-card">
                <div class="birthday-emoji">🎂🎉🎈</div>
                <h2>Happy Birthday, ${escapeHTML(data.name)}! ❤️</h2>
                <p>${escapeHTML(data.message)}</p>
                <div class="birthday-emoji">🎁✨💖</div>
            </div>
        `;

        document.getElementById("birthday").scrollIntoView();

    } catch (error) {
        alert("This surprise link is invalid.");
    }
});