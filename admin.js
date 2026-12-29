// @ts-nocheck
const db = window.supabase.createClient(
    "https://nepljzopktonoaqbtisg.supabase.co",
    "sb_publishable_7BixceJDEwxRtvhEKwGoGQ_3L4Xe5QK"
);

document.getElementById("login-form").addEventListener("submit", async event => {
    event.preventDefault();
    const message = document.getElementById("message");
    message.textContent = "Logging in...";

    const { error } = await db.auth.signInWithPassword({
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    });

    if (error) {
        message.textContent = "Login failed: " + error.message;
        return;
    }
    location.href = "dashboard.html";
});