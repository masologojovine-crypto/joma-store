// @ts-nocheck
const db = window.supabase.createClient(
    "https://nepljzopktonoaqbtisg.supabase.co",
    "sb_publishable_7BixceJDEwxRtvhEKwGoGQ_3L4Xe5QK"
);

const statuses = ["pending", "confirmed", "delivered", "cancelled"];
const money = value => "TSh " + Number(value).toLocaleString("en-US");
const show = (id, text) => document.getElementById(id).textContent = text;

async function loadOrders() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) {
        location.href = "admin.html";
        return;
    }

    show("message", "Loading...");
    const { data, error } = await db
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        show("message", "Could not load orders: " + error.message);
        return;
    }

    show("message", data.length ? "" : "No orders to show.");
    show("count", data.length);
    show("pending", data.filter(o => o.status === "pending").length);
    show("revenue", money(data
        .filter(o => o.status !== "cancelled")
        .reduce((sum, o) => sum + Number(o.total), 0)));

    const list = document.getElementById("orders");
    list.innerHTML = "";
    data.forEach(order => list.appendChild(orderCard(order)));
}

// textContent keeps anything a customer types from running as code
function orderCard(order) {
    const card = document.createElement("article");
    const items = Array.isArray(order.items) ? order.items : [];

    card.textContent = [
        order.customer_name + " (" + order.phone + ")",
        order.delivery_address,
        ...items.map(i => i.name + " x " + i.quantity + ": " + money(i.price * i.quantity)),
        "Total: " + money(order.total),
        order.notes ? "Notes: " + order.notes : "",
        new Date(order.created_at).toLocaleString()
    ].filter(Boolean).join("\n");

    const select = document.createElement("select");
    select.setAttribute("aria-label", "Order status");
    statuses.forEach(status => select.add(new Option(status, status)));
    select.value = order.status;

    select.addEventListener("change", async () => {
        const { data, error } = await db
            .from("orders")
            .update({ status: select.value })
            .eq("id", order.id)
            .select("id");

        if (error || !data.length) {
            alert("Status not saved. " + (error ? error.message : "Check the update policy."));
        }
        loadOrders();
    });

    card.appendChild(select);
    return card;
}

document.getElementById("refresh").addEventListener("click", loadOrders);
document.getElementById("logout").addEventListener("click", async () => {
    await db.auth.signOut();
    location.href = "admin.html";
});

loadOrders();