// ==========================================================================
// Cat Coffee TP.HCM – Xử lý sản phẩm, bộ lọc, giỏ hàng localStorage & đặt hàng COD
// ==========================================================================

const CART_STORAGE_KEY = "cat_coffee_cart_v1";
const SHIPPING_FEE = 25000;
const FREESHIP_THRESHOLD = 300000;

// Cấu hình Web App của dự án Firebase moc-shop-2500015900 (gói miễn phí Spark)
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAtFVX3wP4ZyreGQ-oCHFLu44fSFwqMUqQ",
  authDomain: "moc-shop-2500015900.firebaseapp.com",
  projectId: "moc-shop-2500015900",
  storageBucket: "moc-shop-2500015900.firebasestorage.app",
  messagingSenderId: "338295755367",
  appId: "1:338295755367:web:9a6b7f298bd8183c9cfac2"
};

const FIREBASE_CDN_VERSION = "11.0.2";
let firestoreClientPromise = null;

// Khởi tạo Firebase JS SDK qua CDN chính thức và lấy kết nối Firestore
function getFirestoreClient() {
  if (!firestoreClientPromise) {
    firestoreClientPromise = Promise.all([
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_CDN_VERSION}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_CDN_VERSION}/firebase-firestore.js`)
    ])
      .then(([firebaseApp, firebaseFirestore]) => {
        const app = firebaseApp.initializeApp(FIREBASE_CONFIG);
        const db = firebaseFirestore.getFirestore(app);
        return {
          db,
          collection: firebaseFirestore.collection,
          addDoc: firebaseFirestore.addDoc,
          serverTimestamp: firebaseFirestore.serverTimestamp
        };
      })
      .catch((error) => {
        firestoreClientPromise = null;
        throw error;
      });
  }
  return firestoreClientPromise;
}

let activeCategory = "all";
let cart = loadCartFromStorage();
let toastTimer = null;
let isCheckoutInView = false;

// Định dạng tiền VNĐ chuẩn dạng 120.000đ
function formatVND(amount) {
  const safeNumber = Math.max(0, Math.round(Number(amount) || 0));
  return safeNumber.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
}

// Đọc giỏ hàng từ localStorage an toàn
function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Chỉ giữ các sản phẩm hợp lệ có trong PRODUCTS
    return parsed
      .filter((item) => item && typeof item.id === "string" && Number(item.qty) > 0)
      .filter((item) => PRODUCTS.some((p) => p.id === item.id))
      .map((item) => ({ id: item.id, qty: Math.floor(Number(item.qty)) }));
  } catch (e) {
    return [];
  }
}

// Lưu giỏ hàng xuống localStorage
function saveCartToStorage() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (e) {
    // Bỏ qua nếu trình duyệt chặn localStorage ở chế độ riêng tư nghiêm ngặt
  }
}

// Tìm thông tin gốc của sản phẩm theo id
function findProduct(productId) {
  return PRODUCTS.find((p) => p.id === productId);
}

// Hiển thị thông báo nhanh (toast)
function showToast(message) {
  const toastEl = document.getElementById("toast-notification");
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

// Hiển thị lưới sản phẩm theo nhóm đang chọn
function renderProducts() {
  const gridEl = document.getElementById("product-grid");
  if (!gridEl) return;

  const filtered =
    activeCategory === "all"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  gridEl.innerHTML = filtered
    .map(
      (product) => `
      <article class="product-card">
        <div class="product-thumb" style="background: ${product.bgColor};">
          <span class="product-badge" style="color: ${product.tagColor};">${product.badge}</span>
          <span class="product-emoji" aria-hidden="true">${product.emoji}</span>
          <span class="product-cat-tag">${product.categoryLabel}</span>
        </div>
        <div class="product-body">
          <h3 class="product-name">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <span class="product-price">${formatVND(product.price)}</span>
            <button type="button" class="add-to-cart-btn" data-add-id="${product.id}">
              + Thêm vào giỏ
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

// Thao tác thêm / tăng / giảm / xóa giỏ hàng
function addToCart(productId) {
  const product = findProduct(productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }

  saveCartToStorage();
  renderCart();
  showToast(`🐾 Đã thêm "${product.name}" vào giỏ hàng!`);
}

function updateItemQty(productId, delta) {
  const itemIndex = cart.findIndex((item) => item.id === productId);
  if (itemIndex === -1) return;

  cart[itemIndex].qty += delta;
  if (cart[itemIndex].qty <= 0) {
    cart.splice(itemIndex, 1);
  }

  saveCartToStorage();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCartToStorage();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCartToStorage();
  renderCart();
}

// Tính toán tạm tính, phí giao hàng và tổng tiền
function calculateTotals() {
  let totalQty = 0;
  let subtotal = 0;

  cart.forEach((item) => {
    const product = findProduct(item.id);
    if (product) {
      totalQty += item.qty;
      subtotal += product.price * item.qty;
    }
  });

  let shipping = 0;
  if (subtotal > 0) {
    shipping = subtotal >= FREESHIP_THRESHOLD ? 0 : SHIPPING_FEE;
  }

  const grandTotal = subtotal + shipping;
  return { totalQty, subtotal, shipping, grandTotal };
}

// Cập nhật toàn bộ giao diện giỏ hàng, số lượng trên đầu trang và thanh Freeship
function renderCart() {
  const { totalQty, subtotal, shipping, grandTotal } = calculateTotals();

  // Cập nhật số lượng trên đầu trang, banner & thanh di động
  document.getElementById("cart-count").textContent = String(totalQty);
  document.getElementById("hero-cart-count").textContent = String(totalQty);
  document.getElementById("cart-items-total-qty").textContent = String(totalQty);
  document.getElementById("mobile-bar-qty").textContent = String(totalQty);
  document.getElementById("mobile-bar-total").textContent = formatVND(grandTotal);

  const mobileBar = document.getElementById("mobile-cart-bar");
  mobileBar.hidden = totalQty === 0 || isCheckoutInView;

  const clearBtn = document.getElementById("clear-cart-btn");
  clearBtn.hidden = cart.length === 0;

  // Cập nhật thanh tiến độ miễn phí giao hàng
  const freeshipBanner = document.getElementById("freeship-banner");
  const freeshipText = document.getElementById("freeship-text");
  const freeshipFill = document.getElementById("freeship-bar-fill");

  if (subtotal === 0) {
    freeshipBanner.classList.remove("achieved");
    freeshipText.innerHTML = `Mua từ <strong>${formatVND(FREESHIP_THRESHOLD)}</strong> để được <strong>Miễn phí giao hàng (0đ)</strong>!`;
    freeshipFill.style.width = "0%";
  } else if (subtotal < FREESHIP_THRESHOLD) {
    const remaining = FREESHIP_THRESHOLD - subtotal;
    const percent = Math.min(100, Math.round((subtotal / FREESHIP_THRESHOLD) * 100));
    freeshipBanner.classList.remove("achieved");
    freeshipText.innerHTML = `Mua thêm <strong>${formatVND(remaining)}</strong> nữa để được <strong>Miễn phí giao hàng</strong> (tiết kiệm 25.000đ)!`;
    freeshipFill.style.width = `${percent}%`;
  } else {
    freeshipBanner.classList.add("achieved");
    freeshipText.innerHTML = `🎉 Chúc mừng! Đơn hàng của bạn đã đủ điều kiện <strong>Miễn phí giao hàng (0đ)</strong>!`;
    freeshipFill.style.width = "100%";
  }

  // Hiển thị danh sách món hoặc trạng thái giỏ trống
  const emptyStateEl = document.getElementById("empty-cart-state");
  const cartListEl = document.getElementById("cart-list");

  if (cart.length === 0) {
    emptyStateEl.hidden = false;
    cartListEl.innerHTML = "";
  } else {
    emptyStateEl.hidden = true;
    cartListEl.innerHTML = cart
      .map((item) => {
        const product = findProduct(item.id);
        if (!product) return "";
        const lineTotal = product.price * item.qty;
        return `
          <li class="cart-item">
            <div class="cart-item-thumb" style="background: ${product.bgColor};" aria-hidden="true">
              ${product.emoji}
            </div>
            <div class="cart-item-info">
              <h4>${product.name}</h4>
              <div class="cart-item-unit-price">Đơn giá: ${formatVND(product.price)}</div>
              <div class="cart-item-line-total">Thành tiền: ${formatVND(lineTotal)}</div>
            </div>
            <div class="cart-item-controls">
              <div class="qty-control" aria-label="Chỉnh số lượng">
                <button type="button" class="qty-btn" data-qty-id="${product.id}" data-delta="-1" aria-label="Giảm số lượng">−</button>
                <span class="qty-value">${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-id="${product.id}" data-delta="1" aria-label="Tăng số lượng">+</button>
              </div>
              <button type="button" class="remove-item-btn" data-remove-id="${product.id}">
                Xóa món
              </button>
            </div>
          </li>
        `;
      })
      .join("");
  }

  // Cập nhật tạm tính, phí giao hàng, tổng tiền
  document.getElementById("subtotal-amount").textContent = formatVND(subtotal);

  const shippingEl = document.getElementById("shipping-amount");
  if (subtotal === 0) {
    shippingEl.textContent = "0đ";
    shippingEl.classList.remove("shipping-free");
  } else if (shipping === 0) {
    shippingEl.textContent = "0đ (Miễn phí)";
    shippingEl.classList.add("shipping-free");
  } else {
    shippingEl.textContent = formatVND(shipping);
    shippingEl.classList.remove("shipping-free");
  }

  document.getElementById("total-amount").textContent = formatVND(grandTotal);
  document.getElementById("submit-btn-total").textContent = formatVND(grandTotal);
}

// Sinh mã đơn hàng ngẫu nhiên dễ đọc (ví dụ: CC-271148)
function generateOrderCode() {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `CC-${randomDigits}`;
}

// Xóa thông báo lỗi trên form
function clearFormErrors() {
  ["error-name", "error-phone", "error-address", "error-consent"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });

  ["customer-name", "customer-phone", "customer-address"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.remove("input-invalid");
  });

  const generalAlert = document.getElementById("form-general-error");
  if (generalAlert) {
    generalAlert.hidden = true;
    generalAlert.textContent = "";
  }
}

// Kiểm tra hợp lệ dữ liệu đặt hàng theo thói quen khách Việt Nam
function validateOrderForm() {
  clearFormErrors();
  let isValid = true;

  if (cart.length === 0) {
    const generalAlert = document.getElementById("form-general-error");
    generalAlert.textContent = "Giỏ hàng của bạn đang trống. Vui lòng chọn ít nhất 1 sản phẩm trước khi đặt hàng nhé!";
    generalAlert.hidden = false;
    return false;
  }

  const nameInput = document.getElementById("customer-name");
  const phoneInput = document.getElementById("customer-phone");
  const addressInput = document.getElementById("customer-address");
  const consentInput = document.getElementById("customer-consent");

  const nameVal = nameInput.value.trim();
  const phoneVal = phoneInput.value.trim().replace(/\s+/g, "");
  const addressVal = addressInput.value.trim();

  let firstInvalidEl = null;

  if (nameVal.length < 2) {
    document.getElementById("error-name").textContent = "Vui lòng nhập họ tên người nhận hàng.";
    nameInput.classList.add("input-invalid");
    firstInvalidEl = firstInvalidEl || nameInput;
    isValid = false;
  }

  // Số điện thoại Việt Nam hợp lệ: bắt đầu bằng 0 hoặc +84, gồm 10-11 chữ số
  const vnPhoneRegex = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;
  if (!vnPhoneRegex.test(phoneVal)) {
    document.getElementById("error-phone").textContent = "Vui lòng nhập số điện thoại Việt Nam hợp lệ (10 số, ví dụ: 0901234567).";
    phoneInput.classList.add("input-invalid");
    firstInvalidEl = firstInvalidEl || phoneInput;
    isValid = false;
  }

  if (addressVal.length < 6) {
    document.getElementById("error-address").textContent = "Vui lòng nhập địa chỉ cụ thể (số nhà, tên đường, phường/quận) để shipper giao đúng nơi.";
    addressInput.classList.add("input-invalid");
    firstInvalidEl = firstInvalidEl || addressInput;
    isValid = false;
  }

  if (!consentInput.checked) {
    document.getElementById("error-consent").textContent = "Bạn cần tick đồng ý cho cửa hàng dùng thông tin này để giao hàng.";
    firstInvalidEl = firstInvalidEl || consentInput;
    isValid = false;
  }

  if (firstInvalidEl) {
    firstInvalidEl.scrollIntoView({ behavior: "smooth", block: "center" });
    firstInvalidEl.focus({ preventScroll: true });
  }

  return isValid;
}

// Khởi tạo toàn bộ sự kiện khi trang tải xong
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderCart();

  // Tự động ẩn thanh giỏ hàng nổi trên điện thoại khi người dùng đang xem khu vực #gio-hang
  const checkoutSection = document.getElementById("gio-hang");
  if (checkoutSection && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isCheckoutInView = entries.some((entry) => entry.isIntersecting);
        const { totalQty } = calculateTotals();
        document.getElementById("mobile-cart-bar").hidden = totalQty === 0 || isCheckoutInView;
      },
      { threshold: 0.12 }
    );
    observer.observe(checkoutSection);
  }

  // Sự kiện lọc nhóm sản phẩm
  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderProducts();
    });
  });

  // Sự kiện Thêm vào giỏ (ủy quyền sự kiện trên lưới sản phẩm)
  document.getElementById("product-grid").addEventListener("click", (event) => {
    const addBtn = event.target.closest("[data-add-id]");
    if (!addBtn) return;
    addToCart(addBtn.getAttribute("data-add-id"));
  });

  // Sự kiện Tăng / Giảm / Xóa món trong giỏ hàng
  document.getElementById("cart-list").addEventListener("click", (event) => {
    const qtyBtn = event.target.closest("[data-qty-id]");
    if (qtyBtn) {
      const id = qtyBtn.getAttribute("data-qty-id");
      const delta = Number(qtyBtn.getAttribute("data-delta") || 0);
      updateItemQty(id, delta);
      return;
    }

    const removeBtn = event.target.closest("[data-remove-id]");
    if (removeBtn) {
      removeFromCart(removeBtn.getAttribute("data-remove-id"));
    }
  });

  // Nút xóa toàn bộ giỏ hàng
  document.getElementById("clear-cart-btn").addEventListener("click", () => {
    clearCart();
  });

  // Nạp sẵn Firebase SDK ở chế độ nền để thao tác Đặt hàng phản hồi nhanh
  getFirestoreClient().catch(() => {});

  // Xử lý đặt hàng COD và ghi đơn vào Cloud Firestore (collection "donhang")
  const orderForm = document.getElementById("order-form");
  const submitBtn = document.getElementById("submit-order-btn");
  const submitBtnLabel = document.getElementById("submit-btn-label");

  orderForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateOrderForm()) return;

    const { totalQty, subtotal, shipping, grandTotal } = calculateTotals();
    const customerName = document.getElementById("customer-name").value.trim();
    const customerPhone = document.getElementById("customer-phone").value.trim();
    const customerAddress = document.getElementById("customer-address").value.trim();
    const customerNote = document.getElementById("customer-note").value.trim();

    const itemsDetail = cart.map((item) => {
      const product = findProduct(item.id);
      return {
        id: item.id,
        tenSanPham: product ? product.name : item.id,
        nhom: product ? product.categoryLabel : "",
        donGia: product ? product.price : 0,
        soLuong: item.qty,
        thanhTien: product ? product.price * item.qty : 0
      };
    });

    submitBtn.disabled = true;
    if (submitBtnLabel) {
      submitBtnLabel.textContent = "⏳ Đang gửi đơn hàng...";
    }

    try {
      const { db, collection, addDoc, serverTimestamp } = await getFirestoreClient();
      const docRef = await addDoc(collection(db, "donhang"), {
        hoTen: customerName,
        soDienThoai: customerPhone,
        diaChiGiaoHang: customerAddress,
        ghiChu: customerNote,
        phuongThucThanhToan: "COD",
        dongYGiaoHang: true,
        tongSoMon: totalQty,
        danhSachMon: itemsDetail,
        tamTinh: subtotal,
        phiGiaoHang: shipping,
        tongTien: grandTotal,
        trangThai: "cho_xac_nhan",
        thoiGianTao: serverTimestamp()
      });

      // Ghi thành công: hiển thị mã đơn từ Firestore và làm trống giỏ hàng
      document.getElementById("confirm-order-code").textContent = docRef.id;
      document.getElementById("confirm-customer-name").textContent = customerName;
      document.getElementById("confirm-customer-phone").textContent = customerPhone;
      document.getElementById("confirm-customer-address").textContent = customerAddress;
      document.getElementById("confirm-order-total").textContent = formatVND(grandTotal);

      clearCart();
      orderForm.reset();
      clearFormErrors();
      document.getElementById("order-modal").hidden = false;
    } catch (error) {
      console.error("Lỗi khi lưu đơn hàng lên Firestore:", error);
      const generalAlert = document.getElementById("form-general-error");
      generalAlert.textContent =
        "Không thể lưu đơn hàng lên hệ thống lúc này. Vui lòng kiểm tra kết nối mạng và thử đặt lại nhé!";
      generalAlert.hidden = false;
      generalAlert.scrollIntoView({ behavior: "smooth", block: "center" });
    } finally {
      submitBtn.disabled = false;
      if (submitBtnLabel) {
        submitBtnLabel.textContent = "Đặt hàng ngay (COD)";
      }
    }
  });

  // Đóng hộp thoại xác nhận đơn
  const orderModal = document.getElementById("order-modal");
  document.getElementById("close-modal-btn").addEventListener("click", () => {
    orderModal.hidden = true;
  });

  orderModal.addEventListener("click", (event) => {
    if (event.target === orderModal) {
      orderModal.hidden = true;
    }
  });
});
