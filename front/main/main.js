// main.js
const API = 'http://localhost:5000/api';

const user = JSON.parse(localStorage.getItem('user'));
if (!user) {
    location.replace('../reg.html');
    throw new Error('Redirecting...');
}

const sweets = [
    { id: 1, name: "Торт 'Красный бархат'", price: 2490,  desc: "Нежный бисквит с крем-чиз • 2 кг • Ягодный декор" },
    { id: 2, name: "Макаруны ассорти", price: 1290,  desc: "12 штук • 6 разных вкусов • Хрустящие и нежные" },
    { id: 3, name: "Шоколадный фондан", price: 890,  desc: "Тёплый шоколадный пирог с жидкой сердцевиной • Подаётся с мороженым" },
    { id: 4, name: "Тирамису классический", price: 1790,  desc: "Итальянский десерт с маскарпоне • Кофе и какао" },
    { id: 5, name: "Эклеры ванильные", price: 690,  desc: "6 штук • Нежный заварной крем • Глазурь" },
    { id: 6, name: "Чизкейк Нью-Йорк", price: 2190,   desc: "Классический чизкейк с ягодным соусом • 1.8 кг" },
    { id: 7, name: "Птифуры ассорти", price: 1590,   desc: "16 мини-десертов • Идеально к чаю • Разные вкусы" },
    { id: 8, name: "Круассаны с шоколадом", price: 490,  desc: "4 штуки • Свежая слоёная выпечка • Хрустящие" }
];

const masters = {
    София: {specialty:"Авторские торты", experience:"12 лет", signature:"Торт 'Красный бархат'", quote:"Сладости должны приносить радость!", achievements: "Победитель конкурса 'Лучший кондитер 2023'"},
    Анна: {specialty:"Французские десерты", experience:"8 лет", signature:"Макаруны", quote:"Искусство в каждой детали", achievements: "Сертифицированный мастер макарун"},
    Мария: {specialty:"Шоколадные изделия", experience:"10 лет", signature:"Шоколадный фондан", quote:"Шоколад - это любовь в съедобной форме", achievements: "Международный сертификат шоколатье"}
};

let cart = JSON.parse(localStorage.getItem('cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    // Обновляем данные пользователя
    document.getElementById('name').textContent = user.name || user.email;
    const userAvatar = document.getElementById('userAvatar');
    if (user.name) {
        userAvatar.textContent = user.name.charAt(0).toUpperCase();
    }

    // Навигация
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            const text = this.querySelector('.nav-text').textContent;
            switch(text) {
                case 'ГЛАВНАЯ':
                    showMainPage();
                    break;
                case 'КАТАЛОГ':
                    showCatalog();
                    break;
                case 'КОНДИТЕРЫ':
                    showMasters();
                    break;
                case 'ЗАКАЗЫ':
                    showOrders();
                    break;
            }
        });
    });

    document.getElementById('logout').onclick = () => {
        localStorage.clear();
        location.href = '../reg.html';
    };

    // Инициализация
    showMainPage();
    updateCartCount();
});

// Функции навигации
function showMainPage() {
    document.querySelector('.sweets-main').innerHTML = `
        <!-- Header Stats -->
        <section class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon">🍰</div>
                <div class="stat-data">
                    <div class="stat-value">${sweets.length}</div>
                    <div class="stat-label">ДЕСЕРТОВ</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">👥</div>
                <div class="stat-data">
                    <div class="stat-value">1.8K</div>
                    <div class="stat-label">КЛИЕНТОВ</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">⭐</div>
                <div class="stat-data">
                    <div class="stat-value">4.9</div>
                    <div class="stat-label">РЕЙТИНГ</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🚚</div>
                <div class="stat-data">
                    <div class="stat-value">45</div>
                    <div class="stat-label">ДОСТАВОК</div>
                </div>
            </div>
        </section>

        <!-- Кондитеры Section -->
        <section class="section">
            <div class="section-header">
                <h2>НАШИ КОНДИТЕРЫ</h2>
            </div>
            <div class="bakers-grid">
                ${Object.keys(masters).map(name => `
                    <div class="baker-card" onclick="showMaster('${name}')">
                        <div class="baker-avatar">${name.charAt(0)}</div>
                        <div class="baker-info">
                            <h3>${name.toUpperCase()}</h3>
                            <div class="baker-stats">
                                <span class="stat">${masters[name].specialty}</span>
                                <span class="stat">${masters[name].experience}</span>
                            </div>
                        </div>
                        <div class="baker-status active"></div>
                    </div>
                `).join('')}
            </div>
        </section>

        <!-- Products Section -->
        <section class="section">
            <div class="section-header">
                <h2>ПОПУЛЯРНЫЕ ДЕСЕРТЫ</h2>
                <div class="section-controls">
                    <button class="control-btn" onclick="showCatalog()">ВЕСЬ КАТАЛОГ</button>
                </div>
            </div>
            <div class="products-grid">
                ${sweets.slice(0, 3).map(product => `
                    <div class="dessert-card">
                        <div class="dessert-image">
                            ${product.name}
                        </div>
                        <div class="dessert-info">
                            <h3>${product.name}</h3>
                            <div class="dessert-price">${product.price.toLocaleString()} ₽</div>
                            <p class="dessert-description">${product.desc}</p>
                            <div class="product-actions">
                                <button class="btn btn-primary" onclick="showProduct(${product.id})">Подробнее</button>
                                <button class="btn btn-outline" onclick="addToCart(${product.id})">В корзину</button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </section>

        <!-- Footer -->
        <footer class="sweets-footer">
            <div class="footer-content">
                <div class="footer-section">
                    <h4>ROYAL SWEETS</h4>
                    <p>Кондитерская премиум-класса с 2015 года</p>
                </div>
                <div class="footer-section">
                    <h4>КОНТАКТЫ</h4>
                    <div class="network-stats">
                        <span>ТЕЛЕФОН: +7 (495) 123-45-67</span>
                        <span>EMAIL: INFO@ROYALSWEETS.RU</span>
                        <span>АДРЕС: УЛ. СЛАДКАЯ, 15</span>
                    </div>
                </div>
                <div class="footer-section">
                    <h4>ВЕРСИЯ</h4>
                    <p>Royal Sweets v2.1.0</p>
                </div>
            </div>
            <div class="footer-bottom">
                <div class="copyright">© 2024 ROYAL SWEETS. ВСЕ ПРАВА ЗАЩИЩЕНЫ.</div>
                <div class="footer-links">
                    <a href="#">УСЛОВИЯ</a>
                    <a href="#">КОНФИДЕНЦИАЛЬНОСТЬ</a>
                    <a href="#">ПОДДЕРЖКА</a>
                </div>
            </div>
        </footer>
    `;
}

function showCatalog() {
    document.querySelector('.sweets-main').innerHTML = `
        <section class="section">
            <div class="section-header">
                <h2>КАТАЛОГ ДЕСЕРТОВ</h2>
                <div class="section-controls">
                    <div class="filter-select">
                        <select onchange="filterProducts(this.value)">
                            <option value="all">ВСЕ КАТЕГОРИИ</option>
                            <option value="cake">ТОРТЫ</option>
                            <option value="dessert">ПИРОЖНЫЕ</option>
                            <option value="chocolate">ШОКОЛАД</option>
                        </select>
                    </div>
                    <div class="cart-indicator" onclick="showCart()">
                        🛒 Корзина (${cart.length})
                    </div>
                </div>
            </div>
            <div class="products-grid">
                ${sweets.map(product => `
                    <div class="dessert-card">
                        <div class="dessert-image">
                            ${product.name}
                        </div>
                        <div class="dessert-info">
                            <h3>${product.name}</h3>
                            <div class="dessert-price">${product.price.toLocaleString()} ₽</div>
                            <p class="dessert-description">${product.desc}</p>
                            <div class="product-actions">
                                <button class="btn btn-primary" onclick="showProduct(${product.id})">Подробнее</button>
                                <button class="btn btn-outline" onclick="addToCart(${product.id})">В корзину</button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

function showMasters() {
    document.querySelector('.sweets-main').innerHTML = `
        <section class="section">
            <div class="section-header">
                <h2>НАШИ КОНДИТЕРЫ</h2>
            </div>
            <div class="bakers-grid">
                ${Object.keys(masters).map(name => `
                    <div class="baker-card" onclick="showMaster('${name}')">
                        <div class="baker-avatar">${name.charAt(0)}</div>
                        <div class="baker-info">
                            <h3>${name.toUpperCase()}</h3>
                            <div class="baker-stats">
                                <span class="stat">${masters[name].specialty}</span>
                                <span class="stat">${masters[name].experience}</span>
                            </div>
                        </div>
                        <div class="baker-status active"></div>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

function showOrders() {
    document.querySelector('.sweets-main').innerHTML = `
        <section class="section">
            <div class="section-header">
                <h2>ИСТОРИЯ ЗАКАЗОВ</h2>
            </div>
            <div class="orders-container">
                ${cart.length > 0 ? `
                    <div class="orders-list">
                        ${cart.map((item, index) => `
                            <div class="order-item">
                                <div class="order-info">
                                    <h4>${item.name}</h4>
                                    <div class="order-price">${item.price} ₽ × ${item.quantity}</div>
                                </div>
                                <div class="order-actions">
                                    <div class="order-total">${item.price * item.quantity} ₽</div>
                                    <button class="btn-remove" onclick="removeFromCart(${item.id})" title="Удалить">✕</button>
                                </div>
                            </div>
                        `).join('')}
                        <div class="order-total-section">
                            <strong>Итого: ${cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)} ₽</strong>
                            <button class="btn btn-primary" onclick="checkout()">Оформить заказ</button>
                        </div>
                    </div>
                ` : `
                    <div class="empty-orders">
                        <p>У вас пока нет заказов</p>
                        <button class="btn btn-primary" onclick="showCatalog()">Перейти в каталог</button>
                    </div>
                `}
            </div>
        </section>
    `;
}

// Функции продуктов
window.showProduct = (productId) => {
    const product = sweets.find(p => p.id === productId);
    if (!product) {
        alert('Десерт не найден');
        return;
    }

    document.getElementById('productInfo').innerHTML = `
        <div class="product-modal">
            <div class="product-image-modal">${product.name}</div>
            <h3>${product.name}</h3>
            <div class="price-modal">${product.price.toLocaleString()} ₽</div>
            <p class="product-description">${product.desc}</p>
            <div class="reviews-section">
                <h4>Отзывы клиентов</h4>
                <div class="reviews-list">
                    <div class="review">
                        <strong>Мария:</strong> Очень вкусный торт, заказывали на день рождения!
                        <div class="stars">★★★★★</div>
                    </div>
                    <div class="review">
                        <strong>Алексей:</strong> Качество на высоте, рекомендую!
                        <div class="stars">★★★★☆</div>
                    </div>
                </div>
            </div>
            <div class="modal-actions">
                <button class="btn btn-primary" onclick="addToCart(${product.id}); closeModal()">Добавить в корзину</button>
                <button class="btn btn-outline" onclick="closeModal()">Закрыть</button>
            </div>
        </div>
    `;
    document.getElementById('productModal').classList.add('active');
};

window.showMaster = (name) => {
    const m = masters[name];
    document.getElementById('masterInfo').innerHTML = `
        <div class="master-modal">
            <div class="master-avatar-large">${name.charAt(0)}</div>
            <h3>${name}</h3>
            <p><strong>Специализация:</strong> ${m.specialty}</p>
            <p><strong>Опыт:</strong> ${m.experience}</p>
            <p><strong>Фирменное блюдо:</strong> ${m.signature}</p>
            <p><strong>Достижения:</strong> ${m.achievements}</p>
            <p class="master-quote-modal"><em>"${m.quote}"</em></p>
            <div class="modal-actions">
                <button class="btn btn-outline" onclick="closeModal()">Закрыть</button>
            </div>
        </div>
    `;
    document.getElementById('masterModal').classList.add('active');
};

// Корзина
window.addToCart = (productId) => {
    const product = sweets.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification('Товар добавлен в корзину!');
};

// Функция удаления из корзины
window.removeFromCart = (productId) => {
    const itemIndex = cart.findIndex(item => item.id === productId);
    if (itemIndex !== -1) {
        cart.splice(itemIndex, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        
        // Обновляем отображение
        const activeSection = document.querySelector('.nav-item.active .nav-text').textContent;
        if (activeSection === 'ЗАКАЗЫ') {
            showOrders();
        }
        if (document.getElementById('cartModal').classList.contains('active')) {
            showCart();
        }
        
        showNotification('Товар удален из корзины');
    }
};

// Функция очистки всей корзины
window.clearCart = () => {
    if (cart.length === 0) return;
    
    if (confirm('Очистить всю корзину?')) {
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        
        // Обновляем отображение
        const activeSection = document.querySelector('.nav-item.active .nav-text').textContent;
        if (activeSection === 'ЗАКАЗЫ') {
            showOrders();
        }
        if (document.getElementById('cartModal').classList.contains('active')) {
            showCart();
        }
        
        showNotification('Корзина очищена');
    }
};

function updateCartCount() {
    const cartElements = document.querySelectorAll('.cart-indicator');
    cartElements.forEach(el => {
        el.textContent = `🛒 Корзина (${cart.length})`;
    });
}

window.showCart = () => {
    document.getElementById('cartInfo').innerHTML = `
        <div class="cart-modal">
            <h3>Ваша корзина</h3>
            ${cart.length > 0 ? `
                <div class="cart-items">
                    ${cart.map(item => `
                        <div class="cart-item">
                            <div class="item-info">
                                <h4>${item.name}</h4>
                                <div class="item-price">${item.price} ₽ × ${item.quantity}</div>
                            </div>
                            <div class="item-actions">
                                <div class="item-total">${item.price * item.quantity} ₽</div>
                                <button class="btn-remove" onclick="removeFromCart(${item.id})" title="Удалить">✕</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="cart-total">
                    <strong>Итого: ${cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)} ₽</strong>
                </div>
                <div class="cart-actions">
                    <button class="btn btn-danger" onclick="clearCart()">Очистить корзину</button>
                    <div class="modal-actions">
                        <button class="btn btn-primary" onclick="checkout()">Оформить заказ</button>
                        <button class="btn btn-outline" onclick="closeModal()">Продолжить покупки</button>
                    </div>
                </div>
            ` : `
                <p class="empty-cart">Корзина пуста</p>
                <div class="modal-actions">
                    <button class="btn btn-primary" onclick="closeModal(); showCatalog()">Перейти в каталог</button>
                </div>
            `}
        </div>
    `;
    document.getElementById('cartModal').classList.add('active');
};

window.checkout = () => {
    if (cart.length === 0) return;
    alert('Заказ оформлен! Спасибо за покупку!');
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    closeModal();
    showOrders();
};

window.closeModal = () => {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
};

function filterProducts(category) {
    // Простая фильтрация по категориям
    console.log('Фильтр:', category);
}

// Вспомогательная функция для уведомлений
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--gold-primary);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}