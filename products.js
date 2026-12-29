// @ts-nocheck
// Uses "db" and "money" from dashboard.js
const note = text => document.getElementById("p-message").textContent = text;

async function listProducts() {
    const { data, error } = await db.from("products").select("*").order("id");
    if (error) return note("Could not load products: " + error.message);

    const list = document.getElementById("product-list");
    list.innerHTML = "";
    data.forEach(product => {
        const card = document.createElement("article");
        card.textContent = product.name + "\n" + money(product.price);

        const price = document.createElement("button");
        price.textContent = "Change price";
        price.onclick = async () => {
            const value = prompt("New price (TSh)", product.price);
            if (value === null || value.trim() === "" || !(Number(value) >= 0)) return;
            const { error } = await db.from("products")
                .update({ price: Number(value) }).eq("id", product.id);
            note(error ? "Not saved: " + error.message : "Price updated.");
            listProducts();
        };

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.onclick = async () => {
            if (!confirm("Remove " + product.name + "?")) return;
            const { error } = await db.from("products").delete().eq("id", product.id);
            note(error ? "Not removed: " + error.message : "Removed.");
            listProducts();
        };

        card.append(price, remove);
        list.appendChild(card);
    });
}

document.getElementById("product-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.target;
    const button = form.querySelector("button");
    const file = document.getElementById("p-image").files[0];
    button.disabled = true;
    note("Uploading...");

    const path = Date.now() + "." + file.name.split(".").pop().toLowerCase();
    let { error } = await db.storage.from("products").upload(path, file);

    if (!error) {
        const image = db.storage.from("products").getPublicUrl(path).data.publicUrl;
        ({ error } = await db.from("products").insert({
            name: document.getElementById("p-name").value.trim(),
            price: Number(document.getElementById("p-price").value),
            image
        }));
    }

    button.disabled = false;
    if (error) return note("Not added: " + error.message);
    form.reset();
    note("Added to your store.");
    listProducts();
});

listProducts();
