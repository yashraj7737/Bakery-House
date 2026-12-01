
const KEY = "gaganBakeryDataV1";

const defaultProducts = [
    {
        id: "p1",
        name: "Chocolate Truffle Cake",
        category: "Cakes",
        price: 650,
        stock: 12,
        description: "Rich chocolate layers with smooth ganache.",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: "p2",
        name: "Red Velvet Pastry",
        category: "Pastries",
        price: 90,
        stock: 18,
        description: "Soft red velvet sponge with cream cheese.",
        image: "https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: "p3",
        name: "Butter Croissant",
        category: "Breads",
        price: 75,
        stock: 20,
        description: "Flaky, buttery and freshly baked.",
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: "p4",
        name: "Choco Chip Cookies",
        category: "Cookies",
        price: 120,
        stock: 25,
        description: "Crunchy cookies loaded with chocolate chips.",
        image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: "p5",
        name: "Blueberry Cheesecake",
        category: "Cakes",
        price: 180,
        stock: 8,
        description: "Creamy cheesecake topped with blueberry.",
        image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: "p6",
        name: "Chocolate Donut",
        category: "Donuts",
        price: 65,
        stock: 15,
        description: "Soft donut with a chocolate glaze.",
        image: "https://images.unsplash.com/photo-1551024506-0d8915f3d1f7?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: "p7",
        name: "Garlic Bread",
        category: "Breads",
        price: 110,
        stock: 10,
        description: "Toasted bread with garlic and herbs.",
        image: "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: "p8",
        name: "Black Forest Cake",
        category: "Cakes",
        price: 750,
        stock: 7,
        description: "Classic chocolate, cream and cherry cake.",
        image: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=700&q=80"
    }
];

function loadData() {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || {
            products: defaultProducts,
            orders: []
        };
    } catch {
        return {
            products: defaultProducts,
            orders: []
        };
    }
}

let data = loadData();
let cart = {};
let activeCategory = "All";
let searchTerm = "";

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const money = n =>
    "₹" + Number(n || 0).toLocaleString("en-IN");

function save() {
    localStorage.setItem(KEY, JSON.stringify(data));
}

function toast(message) {
    const t = $("#toast");
    t.textContent = message;
    t.classList.add("show");

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        t.classList.remove("show");
    }, 2400);
}

/* PAGE NAVIGATION */

function switchPage(page) {

    $$(".page").forEach(p => p.classList.remove("active"));

    const pages = {
        shop: "shopPage",
        orders: "ordersPage",
        admin: "adminPage"
    };

    $("#" + pages[page]).classList.add("active");

    $$(".nav-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    if (page === "orders") {
        renderCustomerOrders();
    }

    if (page === "admin") {
        renderAdmin();
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

/* PRODUCT CATEGORIES */

function renderCategories() {

    const categories = [
        "All",
        ...new Set(data.products.map(p => p.category))
    ];

    $("#categoryFilters").innerHTML = categories.map(category => `
        <button
            class="category-btn ${activeCategory === category ? "active" : ""}"
            data-category="${escapeHtml(category)}"
        >
            ${escapeHtml(category)}
        </button>
    `).join("");
}

/* DISPLAY PRODUCTS */

function renderProducts() {

    const products = data.products.filter(product => {

        const categoryMatch =
            activeCategory === "All" ||
            product.category === activeCategory;

        const searchMatch =
            product.name.toLowerCase().includes(searchTerm);

        return categoryMatch && searchMatch;
    });

    $("#productGrid").innerHTML = products.length
        ? products.map(product => `

        <article class="product-card">

            <div class="product-image">

                <img
                    src="${safeUrl(product.image)}"
                    alt="${escapeHtml(product.name)}"
                    onerror="this.src='https://placehold.co/600x400/f0e4d6/6f3e25?text=Bakery+Item'"
                >

                <span class="stock-tag ${product.stock < 1 ? "out" : ""}">
                    ${product.stock > 0
                        ? product.stock + " available"
                        : "Out of stock"}
                </span>

            </div>

            <div class="product-info">

                <h3>${escapeHtml(product.name)}</h3>

                <p>${escapeHtml(product.description)}</p>

                <div class="product-foot">

                    <span class="price">
                        ${money(product.price)}
                    </span>

                    <button
                        class="add-btn"
                        data-add="${product.id}"
                        ${product.stock < 1 ? "disabled" : ""}
                    >
                        +
                    </button>

                </div>

            </div>

        </article>

        `).join("")
        : `<div class="no-results">
            No bakery items found.
           </div>`;
}

function renderShop() {
    renderCategories();
    renderProducts();
}

/* CART FUNCTIONS */

function cartCount() {

    return Object.values(cart).reduce(
        (total, quantity) => total + quantity,
        0
    );
}

function cartTotal() {

    return Object.entries(cart).reduce(
        (total, [id, quantity]) => {

            const product = data.products.find(p => p.id === id);

            return total + (product?.price || 0) * quantity;

        },
        0
    );
}

function updateCart() {

    $("#cartCount").textContent = cartCount();

    const entries = Object.entries(cart).filter(
        ([id, quantity]) =>
            quantity > 0 &&
            data.products.some(p => p.id === id)
    );

    $("#cartItems").innerHTML = entries.length

        ? entries.map(([id, quantity]) => {

            const product = data.products.find(p => p.id === id);

            return `

            <div class="cart-row">

                <img src="${safeUrl(product.image)}" alt="">

                <div>

                    <h4>${escapeHtml(product.name)}</h4>

                    <small>${money(product.price)} each</small>

                    <div class="qty-control">

                        <button
                            data-qty="${id}"
                            data-delta="-1"
                        >−</button>

                        <b>${quantity}</b>

                        <button
                            data-qty="${id}"
                            data-delta="1"
                            ${quantity >= product.stock ? "disabled" : ""}
                        >+</button>

                    </div>

                </div>

                <strong>
                    ${money(product.price * quantity)}
                </strong>

            </div>

            `;

        }).join("")

        : `<div class="empty-state">
            <div style="font-size:42px">🧁</div>
            <h3>Your cart is empty</h3>
            <p>Add something delicious from our menu.</p>
           </div>`;

    $("#cartTotal").textContent = money(cartTotal());

    $("#checkoutTotal").textContent = money(cartTotal());

    $("#checkoutBtn").disabled = !entries.length;
}

function openCart() {

    updateCart();

    $("#cartDrawer").classList.add("open");

    $("#cartOverlay").classList.add("show");
}

function closeCart() {

    $("#cartDrawer").classList.remove("open");

    $("#cartOverlay").classList.remove("show");
}

/* CUSTOMER ORDER HISTORY */

function renderCustomerOrders() {

    const phone = localStorage.getItem("gaganLastPhone");

    const orders = data.orders.filter(
        order => order.phone === phone
    );

    $("#customerOrders").innerHTML = orders.length

        ? orders.slice().reverse().map(orderCard).join("")

        : `
        <div class="empty-state">
            <div style="font-size:42px">🧾</div>
            <h3>No orders to show</h3>
            <p>Orders placed using this browser and mobile number will appear here.</p>
            <button class="primary-btn" data-page="shop">
                Explore menu
            </button>
        </div>
        `;
}

function orderCard(order) {

    return `

    <article class="order-card">

        <div class="order-top">

            <strong>${order.id}</strong>

            <span class="status ${
                order.status.toLowerCase().replaceAll(" ", "-")
            }">
                ${escapeHtml(order.status)}
            </span>

        </div>

        <div class="order-meta">

            <b>${escapeHtml(order.name)}</b>
            · ${escapeHtml(order.phone)}

            <br>

            ${order.items.map(item =>
                `${escapeHtml(item.name)} × ${item.qty}`
            ).join(", ")}

            <br>

            ${new Date(order.createdAt).toLocaleString("en-IN")}

            · ${escapeHtml(order.payment)}

        </div>

        <div class="order-bottom">

            <span class="muted">Total</span>

            <strong>${money(order.total)}</strong>

        </div>

    </article>

    `;
}

/* ADMIN DASHBOARD */

function renderAdmin() {

    const today = new Date().toDateString();

    const todaysOrders = data.orders.filter(
        order => new Date(order.createdAt).toDateString() === today
    );

    const sales = todaysOrders.reduce(
        (total, order) => total + order.total,
        0
    );

    const pending = data.orders.filter(
        order => [
            "Pending",
            "Accepted",
            "Preparing"
        ].includes(order.status)
    ).length;

    $("#statsGrid").innerHTML = [

        ["Today's orders", todaysOrders.length],

        ["Today's sales", money(sales)],

        ["Pending orders", pending],

        ["Menu products", data.products.length]

    ].map(([title, value]) => `

        <div class="stat-card">

            <span>${title}</span>

            <strong>${value}</strong>

        </div>

    `).join("");

    renderAdminOrders();

    renderAdminProducts();
}

/* ADMIN ORDER MANAGEMENT */

function renderAdminOrders() {

    $("#adminOrders").innerHTML = data.orders.length

        ? data.orders.slice().reverse().map(order => `

        <article class="order-card">

            <div class="order-top">

                <strong>
                    ${order.id} · ${escapeHtml(order.name)}
                </strong>

                <span class="status">
                    ${escapeHtml(order.status)}
                </span>

            </div>

            <div class="order-meta">

                ${escapeHtml(order.phone)}

                <br>

                ${escapeHtml(order.address)}

                <br>

                ${order.items.map(item =>
                    `${escapeHtml(item.name)} × ${item.qty}`
                ).join(", ")}

                <br>

                ${new Date(order.createdAt).toLocaleString("en-IN")}

                · ${escapeHtml(order.payment)}

                ${order.note
                    ? `<br>Note: ${escapeHtml(order.note)}`
                    : ""}

            </div>

            <div class="order-bottom">

                <strong>${money(order.total)}</strong>

                <div class="order-actions">

                    <select data-status="${order.id}">

                        ${[
                            "Pending",
                            "Accepted",
                            "Preparing",
                            "Ready for pickup",
                            "Out for delivery",
                            "Delivered",
                            "Cancelled"
                        ].map(status => `

                            <option
                                ${order.status === status ? "selected" : ""}
                            >
                                ${status}
                            </option>

                        `).join("")}

                    </select>

                </div>

            </div>

        </article>

        `).join("")

        : `<div class="empty-state">
            No orders received yet.
           </div>`;
}

/* ADMIN PRODUCT MANAGEMENT */

function renderAdminProducts() {

    $("#adminProducts").innerHTML = `

        <form class="admin-form" id="productForm">

            <label>
                Product name
                <input
                    name="name"
                    required
                    placeholder="Pineapple Cake"
                >
            </label>

            <label>
                Category
                <select name="category">
                    <option>Cakes</option>
                    <option>Pastries</option>
                    <option>Breads</option>
                    <option>Cookies</option>
                    <option>Donuts</option>
                    <option>Snacks</option>
                </select>
            </label>

            <label>
                Price (₹)
                <input
                    name="price"
                    type="number"
                    min="1"
                    required
                    placeholder="250"
                >
            </label>

            <label>
                Stock
                <input
                    name="stock"
                    type="number"
                    min="0"
                    required
                    placeholder="10"
                >
            </label>

            <button class="primary-btn" type="submit">
                + Add item
            </button>

        </form>

    ` + data.products.map(product => `

        <div class="admin-product">

            <div class="admin-product-info">

                <img src="${safeUrl(product.image)}" alt="">

                <div>

                    <b>${escapeHtml(product.name)}</b>

                    <small>
                        ${escapeHtml(product.category)}
                        · ${money(product.price)}
                        · Stock: ${product.stock}
                    </small>

                </div>

            </div>

            <div>

                <button
                    class="mini-btn"
                    data-edit="${product.id}"
                >
                    Edit
                </button>

                <button
                    class="mini-btn danger"
                    data-delete="${product.id}"
                >
                    Delete
                </button>

            </div>

        </div>

    `).join("");
}

/* PLACE CUSTOMER ORDER */

function placeOrder(form) {

    if (!cartCount()) {
        return toast("Your cart is empty.");
    }

    const formData = new FormData(form);

    const items = Object.entries(cart).map(([id, qty]) => {

        const product = data.products.find(p => p.id === id);

        return product ? {
            id,
            name: product.name,
            price: product.price,
            qty
        } : null;

    }).filter(Boolean);

    for (const item of items) {

        const product = data.products.find(p => p.id === item.id);

        if (!product || product.stock < item.qty) {
            return toast(`${item.name} does not have enough stock.`);
        }
    }

    const phone = formData.get("phone").trim();

    const order = {

        id: "GBH" + Date.now().toString().slice(-7),

        name: formData.get("name").trim(),

        phone: phone,

        address: formData.get("address").trim(),

        payment: formData.get("payment"),

        note: formData.get("note").trim(),

        items: items,

        total: cartTotal(),

        status: "Pending",

        createdAt: new Date().toISOString()

    };

    // Reduce product stock

    items.forEach(item => {

        const product = data.products.find(
            p => p.id === item.id
        );

        product.stock -= item.qty;

    });

    // Save order

    data.orders.push(order);

    save();

    localStorage.setItem("gaganLastPhone", phone);

    cart = {};

    form.reset();

    $("#checkoutModal").classList.remove("show");

    closeCart();

    renderShop();

    updateCart();

    toast("Order placed! Your order ID is " + order.id);

    switchPage("orders");
}

/* SECURITY HELPERS */

function escapeHtml(value = "") {

    return String(value).replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    }[character]));

}

function safeUrl(url) {

    try {

        const parsed = new URL(url, location.href);

        return ["http:", "https:"].includes(parsed.protocol)
            ? parsed.href
            : "";

    } catch {

        return "";

    }
}

/* ALL CLICK EVENTS */

document.addEventListener("click", event => {

    const page = event.target.closest("[data-page]");

    if (page) {

        event.preventDefault();

        switchPage(page.dataset.page);

        if (page.dataset.scroll) {

            setTimeout(() => {

                document
                    .getElementById(page.dataset.scroll)
                    ?.scrollIntoView({ behavior: "smooth" });

            }, 100);
        }
    }

    // Category selection

    const category = event.target.closest("[data-category]");

    if (category) {

        activeCategory = category.dataset.category;

        renderShop();
    }

    // Add product to cart

    const add = event.target.closest("[data-add]");

    if (add) {

        const product = data.products.find(
            p => p.id === add.dataset.add
        );

        if (product && product.stock > (cart[product.id] || 0)) {

            cart[product.id] = (cart[product.id] || 0) + 1;

            updateCart();

            toast(product.name + " added to cart");
        }
    }

    // Quantity controls

    const qty = event.target.closest("[data-qty]");

    if (qty) {

        const id = qty.dataset.qty;

        const delta = Number(qty.dataset.delta);

        const product = data.products.find(p => p.id === id);

        cart[id] = Math.max(
            0,
            Math.min(product.stock, (cart[id] || 0) + delta)
        );

        if (!cart[id]) {
            delete cart[id];
        }

        updateCart();
    }

    // Update order status

    const status = event.target.closest("[data-status]");

    if (status) {

        const order = data.orders.find(
            o => o.id === status.dataset.status
        );

        if (order) {

            order.status = status.value;

            save();

            renderAdmin();

            toast("Order status updated");
        }
    }

    // Delete product

    const del = event.target.closest("[data-delete]");

    if (del && confirm("Delete this product?")) {

        data.products = data.products.filter(
            p => p.id !== del.dataset.delete
        );

        delete cart[del.dataset.delete];

        save();

        renderAdmin();

        renderShop();

        updateCart();

        toast("Product deleted");
    }

    // Edit product

    const edit = event.target.closest("[data-edit]");

    if (edit) {

        const product = data.products.find(
            p => p.id === edit.dataset.edit
        );

        const name = prompt("Product name:", product.name);

        if (name === null) return;

        const price = prompt("Price (₹):", product.price);

        if (price === null) return;

        const stock = prompt("Available stock:", product.stock);

        if (stock === null) return;

        if (!name.trim() || Number(price) <= 0 || Number(stock) < 0) {
            return toast("Please enter valid details.");
        }

        product.name = name.trim();

        product.price = Number(price);

        product.stock = Number(stock);

        save();

        renderAdmin();

        renderShop();

        toast("Product updated");
    }

    // Close modal

    if (event.target.matches("[data-close-modal]")) {

        $("#checkoutModal").classList.remove("show");
    }

});

/* SEARCH */

$("#searchInput").addEventListener("input", event => {

    searchTerm = event.target.value.toLowerCase().trim();

    renderProducts();

});

/* CART BUTTONS */

$("#openCart").addEventListener("click", openCart);

$("#closeCart").addEventListener("click", closeCart);

$("#cartOverlay").addEventListener("click", closeCart);

/* CHECKOUT */

$("#checkoutBtn").addEventListener("click", () => {

    if (!cartCount()) return;

    $("#checkoutTotal").textContent = money(cartTotal());

    $("#checkoutModal").classList.add("show");

});

$("#checkoutModal").addEventListener("click", event => {

    if (event.target.id === "checkoutModal") {

        event.currentTarget.classList.remove("show");
    }

});

$("#checkoutForm").addEventListener("submit", event => {

    event.preventDefault();

    placeOrder(event.currentTarget);

});

/* ADMIN TABS */

$$(".admin-tab").forEach(button => {

    button.addEventListener("click", () => {

        $$(".admin-tab").forEach(tab => {

            tab.classList.toggle("active", tab === button);

        });

        $("#adminOrders").classList.toggle(
            "hidden",
            button.dataset.adminTab !== "orders"
        );

        $("#adminProducts").classList.toggle(
            "hidden",
            button.dataset.adminTab !== "products"
        );

    });

});

/* ADD NEW PRODUCT */

document.addEventListener("submit", event => {

    if (event.target.id === "productForm") {

        event.preventDefault();

        const formData = new FormData(event.target);

        const name = formData.get("name").trim();

        const price = Number(formData.get("price"));

        const stock = Number(formData.get("stock"));

        if (!name || price <= 0 || stock < 0) {

            return toast("Enter valid product details.");
        }

        data.products.push({

            id: "p" + Date.now(),

            name: name,

            category: formData.get("category"),

            price: price,

            stock: stock,

            description: "Freshly prepared at Gagan Bakery House.",

            image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80"

        });

        save();

        renderAdmin();

        renderShop();

        toast("New product added");

    }

});

/* SYNC OTHER TABS OF SAME BROWSER */

window.addEventListener("storage", event => {

    if (event.key === KEY) {

        data = loadData();

        renderShop();

        renderAdmin();

        renderCustomerOrders();

        updateCart();

    }

});

/* INITIALIZE WEBSITE */

$("#year").textContent = new Date().getFullYear();

renderShop();

updateCart();
