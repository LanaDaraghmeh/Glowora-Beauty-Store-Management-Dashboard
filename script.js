const productForm = document.getElementById("productForm");
const tbody = document.getElementById("tbody");
const emptyProducts = document.getElementById("emptyProducts");

const titleInput = document.getElementById("title");
const brandInput = document.getElementById("brand");
const categoryInput = document.getElementById("category");
const priceInput = document.getElementById("price");
const taxesInput = document.getElementById("taxes");
const adsInput = document.getElementById("ads");
const discountInput = document.getElementById("discount");
const countInput = document.getElementById("count");
const expiryInput = document.getElementById("expiry");

const totalElement = document.getElementById("total");

const searchInput = document.getElementById("search");
const categoryFilter = document.getElementById("categoryFilter");
const stockFilter = document.getElementById("stockFilter");

const deleteAllButton = document.getElementById("deleteAll");
const deleteCount = document.getElementById("deleteCount");

const themeButton = document.getElementById("themeBtn");

const clockElement = document.getElementById("clock");
const dateElement = document.getElementById("date");

const notesElement = document.getElementById("notes");

const totalProductsElement = document.getElementById("totalProducts");
const totalStockElement = document.getElementById("totalStock");
const inventoryValueElement = document.getElementById("inventoryValue");
const lowStockCountElement = document.getElementById("lowStockCount");
const dashboardValueElement = document.getElementById("dashboardValue");

const lowStockList = document.getElementById("lowStockList");
const expiryList = document.getElementById("expiryList");

const categoryCards = document.querySelectorAll(".category-card");
const navLinks = document.querySelectorAll(".nav-link");

let products = JSON.parse(localStorage.getItem("gloworaProducts")) || [];
let editingId = null;

const categories = [
    "Makeup",
    "Skincare",
    "Hair Care",
    "Fragrance",
    "Body Care"
];

function saveProducts() {
    localStorage.setItem("gloworaProducts", JSON.stringify(products));
}

function getNumber(value) {
    return Number(value) || 0;
}

function calculateTotal() {
    const price = getNumber(priceInput.value);
    const taxes = getNumber(taxesInput.value);
    const ads = getNumber(adsInput.value);
    const discount = getNumber(discountInput.value);

    const total = price + taxes + ads - discount;

    totalElement.textContent = `$${Math.max(total, 0).toFixed(2)}`;

    return Math.max(total, 0);
}

[
    priceInput,
    taxesInput,
    adsInput,
    discountInput
].forEach(input => {
    input.addEventListener("input", calculateTotal);
});

function getStockStatus(quantity) {
    if (quantity <= 0) {
        return {
            text: "Out of Stock",
            className: "out"
        };
    }

    if (quantity <= 5) {
        return {
            text: "Low Stock",
            className: "low"
        };
    }

    return {
        text: "In Stock",
        className: "available"
    };
}

function formatDate(date) {
    if (!date) {
        return "—";
    }

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
        return "—";
    }

    return value.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function addProduct(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const brand = brandInput.value.trim();
    const category = categoryInput.value;
    const price = getNumber(priceInput.value);
    const taxes = getNumber(taxesInput.value);
    const ads = getNumber(adsInput.value);
    const discount = getNumber(discountInput.value);
    const quantity = getNumber(countInput.value);
    const expiry = expiryInput.value;

    if (!title || !brand || !category || price < 0 || quantity < 0) {
        return;
    }

    const total = Math.max(
        price + taxes + ads - discount,
        0
    );

    if (editingId !== null) {
        const index = products.findIndex(product => product.id === editingId);

        if (index !== -1) {
            products[index] = {
                ...products[index],
                title,
                brand,
                category,
                price,
                taxes,
                ads,
                discount,
                quantity,
                expiry,
                total
            };
        }

        editingId = null;

        const button = document.getElementById("submit");
        button.innerHTML = "<span>+</span> Add Product";
    } else {
        products.push({
            id: Date.now(),
            title,
            brand,
            category,
            price,
            taxes,
            ads,
            discount,
            quantity,
            expiry,
            total,
            favorite: false
        });
    }

    saveProducts();

    productForm.reset();
    calculateTotal();
    renderProducts();
    updateDashboard();

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
}

function renderProducts() {
    const searchValue = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedStock = stockFilter.value;

    const filteredProducts = products.filter(product => {
        const matchesSearch =
            product.title.toLowerCase().includes(searchValue) ||
            product.brand.toLowerCase().includes(searchValue) ||
            product.category.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        const matchesStock = (() => {
            const quantity = Number(product.quantity);

            if (selectedStock === "available") {
                return quantity > 5;
            }

            if (selectedStock === "low") {
                return quantity > 0 && quantity <= 5;
            }

            if (selectedStock === "out") {
                return quantity <= 0;
            }

            return true;
        })();

        return matchesSearch && matchesCategory && matchesStock;
    });

    tbody.innerHTML = "";

    filteredProducts.forEach((product, index) => {
        const status = getStockStatus(Number(product.quantity));

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>

            <td>
                <strong>${escapeHTML(product.title)}</strong>
            </td>

            <td>${escapeHTML(product.brand)}</td>

            <td>$${Number(product.price).toFixed(2)}</td>

            <td>$${Number(product.discount).toFixed(2)}</td>

            <td>${product.quantity}</td>

            <td>${escapeHTML(product.category)}</td>

            <td>
                <span class="status-badge ${status.className}">
                    ${status.text}
                </span>
            </td>

            <td>${formatDate(product.expiry)}</td>

            <td>
                <button
                    class="favorite-btn ${product.favorite ? "active" : ""}"
                    onclick="toggleFavorite(${product.id})"
                    title="Favorite"
                >
                    ${product.favorite ? "♥" : "♡"}
                </button>
            </td>

            <td>
                <div class="action-buttons">

                    <button
                        class="edit-btn"
                        onclick="editProduct(${product.id})"
                    >
                        Edit
                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteProduct(${product.id})"
                    >
                        Delete
                    </button>

                </div>
            </td>
        `;

        tbody.appendChild(row);
    });

    emptyProducts.classList.toggle(
        "show",
        filteredProducts.length === 0
    );

    deleteCount.textContent = products.length;
}

function editProduct(id) {
    const product = products.find(item => item.id === id);

    if (!product) {
        return;
    }

    editingId = id;

    titleInput.value = product.title;
    brandInput.value = product.brand;
    categoryInput.value = product.category;
    priceInput.value = product.price;
    taxesInput.value = product.taxes;
    adsInput.value = product.ads;
    discountInput.value = product.discount;
    countInput.value = product.quantity;
    expiryInput.value = product.expiry || "";

    calculateTotal();

    const button = document.getElementById("submit");

    button.innerHTML = "<span>✓</span> Update Product";

    document.getElementById("add-product").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteProduct(id) {
    const product = products.find(item => item.id === id);

    if (!product) {
        return;
    }

    products = products.filter(item => item.id !== id);

    saveProducts();
    renderProducts();
    updateDashboard();
}

function toggleFavorite(id) {
    const product = products.find(item => item.id === id);

    if (!product) {
        return;
    }

    product.favorite = !product.favorite;

    saveProducts();
    renderProducts();
}

function deleteAllProducts() {
    if (products.length === 0) {
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete all products?"
    );

    if (!confirmed) {
        return;
    }

    products = [];

    saveProducts();
    renderProducts();
    updateDashboard();
}

function updateDashboard() {
    const totalProducts = products.length;

    const totalStock = products.reduce(
        (sum, product) => sum + Number(product.quantity),
        0
    );

    const inventoryValue = products.reduce(
        (sum, product) =>
            sum + Number(product.total) * Number(product.quantity),
        0
    );

    const lowStockProducts = products.filter(
        product =>
            Number(product.quantity) > 0 &&
            Number(product.quantity) <= 5
    );

    totalProductsElement.textContent = totalProducts;
    totalStockElement.textContent = totalStock;
    inventoryValueElement.textContent =
        `$${inventoryValue.toFixed(2)}`;

    dashboardValueElement.textContent =
        `$${inventoryValue.toFixed(2)}`;

    lowStockCountElement.textContent =
        lowStockProducts.length;

    renderLowStock();
    renderExpiryAlerts();
    updateCategoryCounts();
    updateChart();
}

function renderLowStock() {
    const lowProducts = products
        .filter(product =>
            Number(product.quantity) > 0 &&
            Number(product.quantity) <= 5
        )
        .sort((a, b) =>
            Number(a.quantity) - Number(b.quantity)
        );

    if (lowProducts.length === 0) {
        lowStockList.innerHTML =
            `<p class="empty">No low stock products.</p>`;

        return;
    }

    lowStockList.innerHTML = lowProducts
        .slice(0, 5)
        .map(product => `
            <div class="alert-item">
                <div>
                    <strong>${escapeHTML(product.title)}</strong>
                    <small>${escapeHTML(product.category)}</small>
                </div>

                <strong>${product.quantity} left</strong>
            </div>
        `)
        .join("");
}

function renderExpiryAlerts() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nextThirtyDays = new Date(today);
    nextThirtyDays.setDate(
        nextThirtyDays.getDate() + 30
    );

    const upcoming = products
        .filter(product => {
            if (!product.expiry) {
                return false;
            }

            const expiryDate = new Date(product.expiry);
            expiryDate.setHours(0, 0, 0, 0);

            return (
                expiryDate >= today &&
                expiryDate <= nextThirtyDays
            );
        })
        .sort(
            (a, b) =>
                new Date(a.expiry) -
                new Date(b.expiry)
        );

    if (upcoming.length === 0) {
        expiryList.innerHTML =
            `<p class="empty">No upcoming expiry dates.</p>`;

        return;
    }

    expiryList.innerHTML = upcoming
        .slice(0, 5)
        .map(product => `
            <div class="alert-item">
                <div>
                    <strong>${escapeHTML(product.title)}</strong>
                    <small>${escapeHTML(product.category)}</small>
                </div>

                <small>${formatDate(product.expiry)}</small>
            </div>
        `)
        .join("");
}

function updateCategoryCounts() {
    categories.forEach(category => {
        const element = document.querySelector(
            `[data-category-count="${category}"]`
        );

        if (!element) {
            return;
        }

        const count = products.filter(
            product => product.category === category
        ).length;

        element.textContent = count;
    });
}

function updateChart() {
    const chartBars = document.querySelectorAll(
        "#miniChart span"
    );

    if (chartBars.length === 0) {
        return;
    }

    if (products.length === 0) {
        chartBars.forEach(bar => {
            bar.style.height = "20%";
        });

        return;
    }

    const values = products
        .slice(-7)
        .map(product =>
            Number(product.quantity) *
            Number(product.total)
        );

    const max = Math.max(...values, 1);

    chartBars.forEach((bar, index) => {
        const value = values[index];

        if (value === undefined) {
            bar.style.height = "20%";
            return;
        }

        const percentage =
            Math.max((value / max) * 100, 20);

        bar.style.height = `${percentage}%`;
    });
}

function updateClock() {
    const now = new Date();

    clockElement.textContent =
        now.toLocaleTimeString("en-US", {
            hour12: false
        });

    dateElement.textContent =
        now.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric"
        });
}

function saveNotes() {
    localStorage.setItem(
        "gloworaNotes",
        notesElement.value
    );
}

function loadNotes() {
    const savedNotes =
        localStorage.getItem("gloworaNotes");

    if (savedNotes !== null) {
        notesElement.value = savedNotes;
    }
}

function toggleTheme() {
    document.body.classList.toggle("dark");

    const isDark =
        document.body.classList.contains("dark");

    localStorage.setItem(
        "gloworaTheme",
        isDark ? "dark" : "light"
    );

    themeButton.textContent =
        isDark ? "☀" : "☾";
}

function loadTheme() {
    const savedTheme =
        localStorage.getItem("gloworaTheme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark");
        themeButton.textContent = "☀";
    } else {
        themeButton.textContent = "☾";
    }
}

function escapeHTML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

productForm.addEventListener(
    "submit",
    addProduct
);

searchInput.addEventListener(
    "input",
    renderProducts
);

categoryFilter.addEventListener(
    "change",
    renderProducts
);

stockFilter.addEventListener(
    "change",
    renderProducts
);

deleteAllButton.addEventListener(
    "click",
    deleteAllProducts
);

themeButton.addEventListener(
    "click",
    toggleTheme
);

notesElement.addEventListener(
    "input",
    saveNotes
);

categoryCards.forEach(card => {
    card.addEventListener("click", () => {
        const category =
            card.dataset.category;

        categoryFilter.value = category;

        renderProducts();

        document
            .getElementById("products")
            .scrollIntoView({
                behavior: "smooth"
            });
    });
});

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        navLinks.forEach(item =>
            item.classList.remove("active")
        );

        link.classList.add("active");
    });
});

window.addEventListener("scroll", () => {
    const sections =
        document.querySelectorAll(".section");

    let current = "";

    sections.forEach(section => {
        const top =
            section.offsetTop - 130;

        if (window.scrollY >= top) {
            current = section.id;
        }
    });

    navLinks.forEach(link => {
        link.classList.remove("active");

        if (
            link.getAttribute("href") ===
            `#${current}`
        ) {
            link.classList.add("active");
        }
    });
});

updateClock();
setInterval(updateClock, 1000);

loadTheme();
loadNotes();
calculateTotal();
renderProducts();
updateDashboard();