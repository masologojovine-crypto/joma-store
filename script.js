// SUPABASE CONNECTION
const SUPABASE_URL = "https://nepljzopktonoaqbtisg.supabase.co";
const SUPABASE_KEY = "sb_publishable_7BixceJDEwxRtvhEKwGoGQ_3L4Xe5QK";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
// YOUR SHOP'S WHATSAPP NUMBER: country code first, no +, spaces or leading 0
const STORE_WHATSAPP = "255625068033";

// SAVE CUSTOMER ORDER TO SUPABASE
/**
 * @param {{customer_name: string, phone: string, delivery_address: string, notes?: string, items: object[], total: number}} order
 */
async function saveOrder(order) {

    const { error } = await supabaseClient
        .from('orders')
        .insert([{
            customer_name: order.customer_name,
            phone: order.phone,
            delivery_address: order.delivery_address,
            notes: order.notes || "",
            items: order.items,
            total: order.total,
            status: "pending"
        }]);

    if (error) {
        console.error("Order saving failed:", error.message);
        return false;
    }

    console.log("Order successfully saved!");
    return true;
}
/* =====================================
   JOMA STORE - COMPLETE SHOPPING SYSTEM
   ===================================== */

/**
 * @typedef {Object} Product
 * @property {number} id
 * @property {string} name
 * @property {number} price
 * @property {string} image
 */

/**
 * @typedef {Product & {quantity: number}} CartItem
 */

// 1. PRODUCT DATABASE

/** @type {Product[]} */
let products = [
    {
        id: 1,
        name: "Smartphone",
        price: 350000,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
    },
    {
        id: 2,
        name: "Headphones",
        price: 45000,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    },
    {
        id: 3,
        name: "Laptop",
        price: 750000,
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500"
    },
    {
        id: 4,
        name: "Smart Watch",
        price: 85000,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
        id: 5,
        name: "Camera",
        price: 420000,
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500"
    },
    {
        id: 6,
        name: "Sneakers",
        price: 65000,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    }
];

// 2. SHOPPING CART

/** @type {CartItem[]} */
let cart = [];

// 3. DISPLAY PRODUCTS

/**
 * @param {Product[]} items
 */
function displayProducts(items) {

    const container =
        document.getElementById("product-container");

    if (!container) return;

    container.innerHTML = "";

    if (items.length === 0) {
        container.innerHTML = "<p>No products found.</p>";
        return;
    }

    items.forEach(product => {

        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>TSh ${product.price.toLocaleString("en-US")}</p>
            <button class="add-button" data-id="${product.id}">
                Add to Cart
            </button>
        `;

        container.appendChild(card);
    });
}

// 4. SEARCH PRODUCTS

function searchProducts() {

    const input = document.getElementById("search");

    if (!input) return;

    const searchValue = input.value.toLowerCase().trim();

    const results = products.filter(product =>
        product.name.toLowerCase().includes(searchValue)
    );

    displayProducts(results);
}

// 5. ADD PRODUCTS TO CART

/**
 * @param {number} productId
 */
function addToCart(productId) {

    const product = products.find(
        item => item.id === productId
    );

    if (!product) return;

    const existingItem = cart.find(
        item => item.id === productId
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();

}

// 6. UPDATE SHOPPING CART

function updateCart() {

    const count = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    document.getElementById("cart-count").textContent = count;

    const container = document.getElementById("cart-items");

    let total = 0;

    if (cart.length === 0) {

        container.innerHTML = "<p>Your cart is empty.</p>";

    } else {

        container.innerHTML = "";

        cart.forEach(item => {

            const subtotal = item.price * item.quantity;

            total += subtotal;

            const div = document.createElement("div");

            div.className = "cart-item";

            div.innerHTML = `
                <span>
                    ${item.name} x ${item.quantity}
                    <br>
                    TSh ${subtotal.toLocaleString("en-US")}
                </span>

                <button data-remove="${item.id}">
                    Remove
                </button>
            `;

            container.appendChild(div);

        });
    }

    document.getElementById("cart-total").textContent =
        "Total: TSh " + total.toLocaleString("en-US");

}

// 7. REMOVE PRODUCTS

document.getElementById("cart-items")
    .addEventListener("click", function(event) {

        if (!(event.target instanceof Element)) return;

        const button = event.target.closest("[data-remove]");

        if (!button) return;

        const id = Number(button.getAttribute("data-remove"));

        cart = cart.filter(item => item.id !== id);

        updateCart();

    });

// 8. SEARCH BUTTON

document.getElementById("search-button")
    .addEventListener("click", searchProducts);

// 9. ADD TO CART BUTTONS

document.getElementById("product-container")
    .addEventListener("click", function(event) {

        if (!(event.target instanceof Element)) return;

        const button = event.target.closest(".add-button");

        if (!button) return;

        const id = Number(button.getAttribute("data-id"));

        addToCart(id);

    });

// 10. OPEN SHOPPING CART

document.querySelector(".cart")
    .addEventListener("click", function() {

        document.getElementById("shopping-cart")
            .scrollIntoView({
                behavior: "smooth"
            });

    });

// 11. CUSTOMER CHECKOUT

document.getElementById("checkout-form")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        if (cart.length === 0) {

            alert("Please add products to your cart first.");

            return;
        }

        const name =
            document.getElementById("customer-name").value.trim();

        const phone =
            document.getElementById("customer-phone").value.trim();

        const address =
            document.getElementById("customer-address").value.trim();

        const notes =
            document.getElementById("customer-notes").value.trim();

        if (!name || !phone || !address) {

            alert("Please complete all required fields.");

            return;
        }

        const order = {

            customer_name: name,

            phone: phone,

            delivery_address: address,

            notes: notes,

            items: cart.map(item => ({...item})),

            total: cart.reduce(
                (sum, item) => sum + item.price * item.quantity,
                0
            )

        };

        const form = document.getElementById("checkout-form");
        const submitButton = form.querySelector('[type="submit"], button:not([type])');
        const message = document.getElementById("order-message");

        // prevent sending the same order twice
        if (submitButton) submitButton.disabled = true;
        message.textContent = "Sending your order...";

        const saved = await saveOrder(order);

        if (submitButton) submitButton.disabled = false;

        if (!saved) {
            message.textContent = "Sorry, your order was not sent. Please try again.";
            return;
        }

        message.textContent =
            "Thank you, " + name + "! Your order has been received. ";

        // WhatsApp button with the order already written
        const lines = order.items.map(item =>
            "- " + item.name + " x " + item.quantity + ": TSh " +
            (item.price * item.quantity).toLocaleString("en-US")
        );

        const text = [
            "Hello JOMA STORE, I have placed an order.",
            "Name: " + order.customer_name,
            "Phone: " + order.phone,
            "Address: " + order.delivery_address,
            ...lines,
            "Total: TSh " + order.total.toLocaleString("en-US"),
            order.notes ? "Notes: " + order.notes : ""
        ].filter(Boolean).join("\n");

        const link = document.createElement("a");
        link.href = "https://wa.me/" + STORE_WHATSAPP + "?text=" + encodeURIComponent(text);
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "Send order on WhatsApp";
        link.style.cssText = "display:block;margin-top:12px;padding:14px;background:#25D366;color:#000;border-radius:8px;text-align:center;text-decoration:none";
        message.appendChild(link);

        cart = [];

        updateCart();

        document.getElementById("checkout-form").reset();

    });

// 12. INITIALIZE WEBSITE

displayProducts(products);

updateCart();

console.log("JOMA STORE initialized successfully!");

// Load the products you manage from the admin dashboard
async function loadProducts() {
    const { data, error } = await supabaseClient
        .from("products")
        .select("id, name, price, image")
        .order("id");

    if (error) {
        console.error("Products not loaded:", error.message);
        return; // keep the built-in list
    }
    products = data.map(p => ({ ...p, price: Number(p.price) }));
    displayProducts(products);
}

loadProducts();
