/* ==========================================================================
   بيت المندي | BAIT AL-MANDI — منطق التطبيق: المنيو، المفضلة، الفلترة، والعرض التلقائي
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "bait_almandi_menu_data_v1";
  var FAVORITES_KEY = "bait_almandi_favorites_v1";
  var CART_KEY = "bait_almandi_cart_v1";
  var CUSTOMER_KEY = "bait_almandi_customer_v1";
  var DEFAULT_WHATSAPP = "9647726151606";
  var DEFAULT_DELIVERY_FEE = 2000;
  var DEFAULT_LOGO_SVG =
    '<svg width="22" height="22" viewBox="0 0 32 32" fill="none">' +
    '<path d="M16 4V6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
    '<circle cx="16" cy="4.2" r="1.4" fill="currentColor"/>' +
    '<path d="M5.5 21C5.5 13.8 10.2 8.5 16 8.5C21.8 8.5 26.5 13.8 26.5 21H5.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M3.5 23.5H28.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M8 26.5H24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    "</svg>";

  var HEART_SVG =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>' +
    "</svg>";

  var state = {
    data: null,
    activeView: "menu",
    selectedCategoryId: "all",
    sortMode: "default",
    filterPanelOpen: false,
    searchQuery: "",
    activeMeal: null,
    modalQty: 1,
    spotlightIndex: 0,
    spotlightCount: 0,
    spotlightTimer: null,
    spotlightResumeTimer: null,
    favorites: [],
    cart: [],
    orderType: "delivery",
    lastOrderText: "",
    toastTimer: null
  };

  var revealObserver = null;
  var spotlightObserver = null;

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadMenuData() {
    if (window.BAIT_ALMANDI_PUBLISHED_DATA && typeof window.BAIT_ALMANDI_PUBLISHED_DATA === "object") {
      return cloneData(window.BAIT_ALMANDI_PUBLISHED_DATA);
    }
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        var parsed = JSON.parse(saved);
        if (parsed && parsed.restaurant && Array.isArray(parsed.categories) && Array.isArray(parsed.meals)) {
          if (!parsed.restaurant.whatsapp || parsed.restaurant.whatsapp === "9647701234567") {
            parsed.restaurant.whatsapp = DEFAULT_WHATSAPP;
          }
          if (
            parsed.restaurant.deliveryFee === undefined ||
            parsed.restaurant.deliveryFee === null ||
            isNaN(Number(parsed.restaurant.deliveryFee)) ||
            Number(parsed.restaurant.deliveryFee) < 0
          ) {
            parsed.restaurant.deliveryFee = DEFAULT_DELIVERY_FEE;
          }
          return parsed;
        }
      }
    } catch (e) {}
    return cloneData(window.BAIT_ALMANDI_DEFAULT_DATA);
  }

  function getUiText(key, fallback) {
    var ui = (state.data && state.data.restaurant && state.data.restaurant.uiTexts) || {};
    return typeof ui[key] === "string" && ui[key].trim() !== "" ? ui[key] : fallback;
  }

  function loadFavorites() {
    try {
      var raw = localStorage.getItem(FAVORITES_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {}
    return [];
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(state.favorites));
    } catch (e) {}
  }

  function isFavorite(mealId) {
    return state.favorites.indexOf(mealId) !== -1;
  }

  function toggleFavorite(mealId) {
    var idx = state.favorites.indexOf(mealId);
    if (idx === -1) {
      state.favorites.push(mealId);
    } else {
      state.favorites.splice(idx, 1);
    }
    saveFavorites();
    updateFavoriteBadge();
    syncFavoriteButtons(mealId);
    if (state.activeView === "favorites") {
      renderFavorites();
    }
  }

  function updateFavoriteBadge() {
    var badge = document.getElementById("tab-fav-count");
    if (!badge) return;
    var visibleIds = getVisibleMeals().map(function (m) {
      return m.id;
    });
    var activeCount = state.favorites.filter(function (id) {
      return visibleIds.indexOf(id) !== -1;
    }).length;
    badge.textContent = activeCount;
    badge.classList.toggle("is-visible", activeCount > 0);
  }

  function syncFavoriteButtons(mealId) {
    var liked = isFavorite(mealId);
    document.querySelectorAll('.fav-heart-btn[data-meal-id="' + mealId + '"]').forEach(function (btn) {
      btn.classList.toggle("is-liked", liked);
      btn.setAttribute("aria-pressed", liked ? "true" : "false");
    });

    if (state.activeMeal && state.activeMeal.id === mealId) {
      var modalFavBtn = document.getElementById("modal-fav-btn");
      var modalFavLabel = document.getElementById("modal-fav-label");
      if (modalFavBtn) modalFavBtn.classList.toggle("is-liked", liked);
      if (modalFavLabel) {
        modalFavLabel.textContent = liked
          ? getUiText("favSavedLabel", "في المفضلة")
          : getUiText("favAddLabel", "إضافة للمفضلة");
      }
    }
  }

  function showAppToast(msg) {
    var el = document.getElementById("app-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, 2600);
  }

  function formatPrice(value) {
    return (Number(value) || 0).toLocaleString("en-US");
  }

  function sanitizePhoneForTel(phone) {
    return String(phone || "").replace(/[^\d+]/g, "");
  }

  function toAsciiDigits(val) {
    return String(val || "").replace(/[٠-٩]/g, function (d) {
      return String("٠١٢٣٤٥٦٧٨٩".indexOf(d));
    });
  }

  function normalizeWhatsAppNumber(raw) {
    var digits = toAsciiDigits(raw).replace(/[^\d]/g, "");
    if (!digits) return DEFAULT_WHATSAPP;
    if (digits.indexOf("00") === 0) digits = digits.slice(2);
    if (digits.indexOf("07") === 0 && digits.length === 11) {
      return "964" + digits.slice(1);
    }
    if (digits.indexOf("7") === 0 && digits.length === 10) {
      return "964" + digits;
    }
    return digits;
  }

  function formatWhatsAppDisplay(raw) {
    var norm = normalizeWhatsAppNumber(raw);
    if (norm.indexOf("964") === 0 && norm.length === 13) {
      return "0" + norm.slice(3);
    }
    return norm;
  }

  function getRestaurantWhatsApp() {
    var raw = state.data && state.data.restaurant && state.data.restaurant.whatsapp;
    return normalizeWhatsAppNumber(raw || DEFAULT_WHATSAPP);
  }

  function buildInstagramUrl(val) {
    var raw = String(val || "").trim();
    if (!raw) return "https://www.instagram.com/";
    if (/^https?:\/\//i.test(raw)) return raw;
    return "https://www.instagram.com/" + raw.replace(/^@/, "") + "/";
  }

  function buildOpenStreetMapUrl(mapUrl, address) {
    var raw = String(mapUrl || "").trim();
    if (/^https?:\/\//i.test(raw)) return raw;
    return "https://www.openstreetmap.org/search?query=" + encodeURIComponent(address || "");
  }

  function normalizeArabic(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[٠-٩]/g, function (d) {
        return String("٠١٢٣٤٥٦٧٨٩".indexOf(d));
      })
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/\s+/g, " ")
      .trim();
  }

  function createFallbackEl(label) {
    var div = document.createElement("div");
    div.className = "img-fallback";
    div.textContent = label || "بيت المندي";
    return div;
  }

  function createSafeImage(src, alt, fallbackLabel, eager) {
    var img = document.createElement("img");
    img.src = src || "";
    img.alt = alt || "";
    img.loading = eager ? "eager" : "lazy";
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", function () {
      if (img.parentNode) {
        img.parentNode.replaceChild(createFallbackEl(fallbackLabel || alt), img);
      }
    });
    return img;
  }

  function getVisibleMeals() {
    return (state.data.meals || []).filter(function (m) {
      return m.visible !== false;
    });
  }

  function getCategoryName(catId) {
    var found = (state.data.categories || []).find(function (c) {
      return c.id === catId;
    });
    return found ? found.name : "";
  }

  function getFilteredMeals() {
    var visible = getVisibleMeals();
    var normalizedQuery = normalizeArabic(state.searchQuery);
    var tokens = normalizedQuery ? normalizedQuery.split(" ").filter(Boolean) : [];

    var filtered = visible.filter(function (meal) {
      var matchesCat =
        state.selectedCategoryId === "all" || meal.categoryId === state.selectedCategoryId;
      if (!matchesCat) return false;
      if (state.sortMode === "featured" && meal.featured !== true) return false;
      if (!tokens.length) return true;

      var haystack = normalizeArabic(
        meal.name + " " + meal.description + " " + getCategoryName(meal.categoryId) + " " + meal.price
      );
      return tokens.every(function (tok) {
        return haystack.indexOf(tok) !== -1;
      });
    });

    if (state.sortMode === "price-asc") {
      filtered = filtered.slice().sort(function (a, b) {
        return (Number(a.price) || 0) - (Number(b.price) || 0);
      });
    } else if (state.sortMode === "price-desc") {
      filtered = filtered.slice().sort(function (a, b) {
        return (Number(b.price) || 0) - (Number(a.price) || 0);
      });
    }

    return filtered;
  }

  function renderLogoSlot(container, logoSrc, name, sizePx) {
    if (!container) return;
    container.innerHTML = "";
    if (logoSrc) {
      container.appendChild(createSafeImage(logoSrc, name, name, true));
    } else {
      container.innerHTML = DEFAULT_LOGO_SVG.replace(
        /width="22" height="22"/,
        'width="' + sizePx + '" height="' + sizePx + '"'
      );
    }
  }

  function createHeartButton(mealId) {
    var favBtn = document.createElement("button");
    favBtn.type = "button";
    var liked = isFavorite(mealId);
    favBtn.className = "fav-heart-btn" + (liked ? " is-liked" : "");
    favBtn.setAttribute("data-meal-id", mealId);
    favBtn.setAttribute("aria-label", "إضافة للمفضلة");
    favBtn.setAttribute("aria-pressed", liked ? "true" : "false");
    favBtn.innerHTML = HEART_SVG;
    favBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      toggleFavorite(mealId);
    });
    return favBtn;
  }

  /* ==========================================================================
     سلة الطلب وإتمام الطلب عبر واتساب
     ========================================================================== */
  function loadCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          return arr.filter(function (item) {
            return item && typeof item.mealId === "string" && Number(item.qty) > 0;
          });
        }
      }
    } catch (e) {}
    return [];
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    } catch (e) {}
  }

  function getMealById(mealId) {
    return getVisibleMeals().find(function (m) {
      return m.id === mealId;
    });
  }

  function pruneUnavailableCartItems() {
    var before = state.cart.length;
    state.cart = state.cart.filter(function (item) {
      return Boolean(getMealById(item.mealId));
    });
    if (state.cart.length !== before) saveCart();
  }

  function getCartTotalCount() {
    return state.cart.reduce(function (sum, item) {
      return sum + (Number(item.qty) || 0);
    }, 0);
  }

  function getCartTotalAmount() {
    return state.cart.reduce(function (sum, item) {
      var meal = getMealById(item.mealId);
      return sum + (meal ? (Number(meal.price) || 0) * (Number(item.qty) || 0) : 0);
    }, 0);
  }

  function getCartMealQty(mealId) {
    return state.cart.reduce(function (sum, item) {
      return item.mealId === mealId ? sum + (Number(item.qty) || 0) : sum;
    }, 0);
  }

  function updateCartBadge() {
    var badge = document.getElementById("tab-cart-count");
    if (!badge) return;
    var count = getCartTotalCount();
    badge.textContent = count;
    badge.classList.toggle("is-visible", count > 0);
  }

  function hideReadyBox() {
    var box = document.getElementById("whatsapp-ready-box");
    if (box) box.classList.add("is-hidden");
  }

  function addToCart(meal, qty, note) {
    if (!meal) return;
    var addQty = Math.max(1, Number(qty) || 1);
    var cleanNote = String(note || "").trim();
    var existing = state.cart.find(function (item) {
      return item.mealId === meal.id && (item.note || "") === cleanNote;
    });
    if (existing) {
      existing.qty += addQty;
    } else {
      state.cart.push({
        mealId: meal.id,
        qty: addQty,
        note: cleanNote
      });
    }
    saveCart();
    hideReadyBox();
    updateCartBadge();
    syncCardCartControls(meal.id);
    if (state.activeView === "cart") {
      renderCartView();
    }
  }

  function changeMealQuickQty(meal, delta) {
    if (!meal) return;
    var idx = -1;
    for (var i = state.cart.length - 1; i >= 0; i--) {
      if (state.cart[i].mealId === meal.id) {
        idx = i;
        break;
      }
    }
    if (idx === -1) {
      if (delta > 0) {
        addToCart(meal, delta, "");
        showAppToast("تمت إضافة " + meal.name + " للسلة");
      }
      return;
    }
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveCart();
    hideReadyBox();
    updateCartBadge();
    syncCardCartControls(meal.id);
    if (state.activeView === "cart") {
      renderCartView();
    }
  }

  function createCardCartControl(meal) {
    var wrap = document.createElement("div");
    wrap.className = "card-cart-slot";
    wrap.setAttribute("data-cart-meal-id", meal.id);
    renderCardCartSlot(wrap, meal);
    return wrap;
  }

  function renderCardCartSlot(slot, meal) {
    slot.innerHTML = "";
    var qty = getCartMealQty(meal.id);
    if (qty <= 0) {
      var addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "card-add-btn";
      addBtn.setAttribute("aria-label", "إضافة " + meal.name + " إلى السلة");
      addBtn.textContent = "+ أضف";
      addBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        changeMealQuickQty(meal, 1);
      });
      slot.appendChild(addBtn);
      return;
    }

    var stepper = document.createElement("div");
    stepper.className = "card-qty-stepper";

    var incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "card-qty-btn";
    incBtn.setAttribute("aria-label", "زيادة الكمية");
    incBtn.textContent = "+";
    incBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      changeMealQuickQty(meal, 1);
    });

    var valEl = document.createElement("span");
    valEl.className = "card-qty-val tabular-nums";
    valEl.textContent = String(qty);

    var decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "card-qty-btn";
    decBtn.setAttribute("aria-label", "إنقاص الكمية");
    decBtn.textContent = "−";
    decBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      changeMealQuickQty(meal, -1);
    });

    stepper.appendChild(incBtn);
    stepper.appendChild(valEl);
    stepper.appendChild(decBtn);
    slot.appendChild(stepper);
  }

  function syncCardCartControls(mealId) {
    var meal = getMealById(mealId);
    if (!meal) return;
    document.querySelectorAll('.card-cart-slot[data-cart-meal-id="' + mealId + '"]').forEach(function (slot) {
      renderCardCartSlot(slot, meal);
    });
  }

  function syncAllCardCartControls() {
    document.querySelectorAll(".card-cart-slot[data-cart-meal-id]").forEach(function (slot) {
      var mealId = slot.getAttribute("data-cart-meal-id");
      var meal = getMealById(mealId);
      if (meal) renderCardCartSlot(slot, meal);
    });
  }

  function updateFilterIndicator() {
    var dot = document.getElementById("filter-active-dot");
    var isActive = state.selectedCategoryId !== "all" || state.sortMode !== "default";
    if (dot) dot.classList.toggle("is-visible", isActive);

    document.querySelectorAll("#filter-sort-chips .filter-sort-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-sort") === state.sortMode);
    });
  }

  function updateSpotlightVisibility() {
    var stage = document.getElementById("spotlight-stage");
    if (!stage) return;
    var hasSearch = state.searchQuery.trim().length > 0;
    var hideSpotlight = state.spotlightCount === 0 || hasSearch || state.sortMode === "featured";
    stage.classList.toggle("is-hidden", hideSpotlight);
    if (hideSpotlight) {
      stopSpotlightAutoPlay();
    } else if (state.activeView === "menu" && !state.activeMeal) {
      startSpotlightAutoPlay();
    }
  }

  function renderRestaurantInfo() {
    var r = state.data.restaurant;
    var displayName = r.nameAr + " | " + r.nameEn;
    var telHref = "tel:" + sanitizePhoneForTel(r.phone);

    document.title = displayName;
    document.getElementById("header-brand-name").textContent = displayName;
    document.getElementById("header-call-btn").href = telHref;

    var modalCallLink = document.getElementById("modal-call-link");
    if (modalCallLink) modalCallLink.href = telHref;

    renderLogoSlot(document.getElementById("header-logo-wrap"), r.logoImage, displayName, 20);
    renderLogoSlot(document.getElementById("profile-logo-wrap"), r.logoImage, displayName, 24);
    renderLogoSlot(document.getElementById("modal-rest-avatar"), r.logoImage, displayName, 20);

    var modalRestName = document.getElementById("modal-rest-name");
    if (modalRestName) modalRestName.textContent = r.nameAr;
    var modalRestSub = document.getElementById("modal-rest-sub");
    if (modalRestSub) modalRestSub.textContent = r.tagline || "عرض موقع المطعم وساعات العمل";

    var viewsSheet = document.getElementById("app-views");
    var bgColor = r.bgColor || "#FFFFFF";
    document.documentElement.style.setProperty("--bg-cream", bgColor);
    if (viewsSheet) {
      if (r.bgImage) {
        viewsSheet.style.backgroundImage =
          "linear-gradient(rgba(255, 255, 255, 0.90), rgba(255, 255, 255, 0.94)), url('" + r.bgImage + "')";
        viewsSheet.style.backgroundSize = "cover";
        viewsSheet.style.backgroundPosition = "center";
        viewsSheet.style.backgroundAttachment = "local";
      } else {
        viewsSheet.style.backgroundImage = "";
        viewsSheet.style.backgroundColor = bgColor;
      }
    }

    var searchInput = document.getElementById("meal-search-input");
    if (searchInput) searchInput.placeholder = getUiText("searchPlaceholder", "ابحث عن مندي، قوزي، دولمة...");
    document.getElementById("tab-label-menu").textContent = getUiText("tabMenuLabel", "المنيو");
    var tabCartLabel = document.getElementById("tab-label-cart");
    if (tabCartLabel) tabCartLabel.textContent = getUiText("tabCartLabel", "السلة");
    document.getElementById("tab-label-fav").textContent = getUiText("tabFavLabel", "المفضلة");
    document.getElementById("tab-label-info").textContent = getUiText("tabInfoLabel", "المطعم");
    document.getElementById("fav-page-title").textContent = getUiText("favPageTitle", "وجباتي المفضلة");
    var cartTitleEl = document.getElementById("cart-page-title");
    if (cartTitleEl) cartTitleEl.textContent = getUiText("cartPageTitle", "سلة الطلب");
    var cartEmptyEl = document.getElementById("cart-empty-text");
    if (cartEmptyEl) cartEmptyEl.textContent = getUiText("cartEmptyText", "سلة الطلب فارغة حالياً");
    var waOrderLabel = document.getElementById("whatsapp-order-label");
    if (waOrderLabel) waOrderLabel.textContent = getUiText("whatsappOrderLabel", "إتمام الطلب عبر واتساب");

    document.getElementById("info-call-title").textContent = getUiText("callBtnTitle", "اتصال مباشر");
    document.getElementById("info-ig-title").textContent = getUiText("igBtnTitle", "إنستغرام");
    document.getElementById("info-address-label").textContent = getUiText("addressLabel", "الموقع (اضغط للفتح على الخريطة)");
    document.getElementById("info-hours-label").textContent = getUiText("hoursLabel", "ساعات العمل");
    document.getElementById("info-service-label").textContent = getUiText("serviceLabel", "الضيافة والخدمة");
    document.getElementById("modal-share-label").textContent = getUiText("shareBtnLabel", "مشاركة");
    document.getElementById("modal-done-label").textContent = getUiText("addToCartLabel", "إضافة للسلة");

    var waNorm = getRestaurantWhatsApp();
    var waDisplay = formatWhatsAppDisplay(waNorm);
    var waHref = "https://wa.me/" + waNorm;
    var infoWaBtn = document.getElementById("info-whatsapp-btn");
    if (infoWaBtn) infoWaBtn.href = waHref;
    var infoWaDisplay = document.getElementById("info-whatsapp-display");
    if (infoWaDisplay) infoWaDisplay.textContent = waDisplay;
    var checkoutWaDisplay = document.getElementById("checkout-wa-display");
    if (checkoutWaDisplay) checkoutWaDisplay.textContent = "واتساب: " + waDisplay;

    var heroImg = document.getElementById("info-hero-img");
    if (heroImg) {
      heroImg.src = r.heroImage;
      heroImg.alt = displayName;
    }
    var heroBgImg = document.getElementById("info-hero-bg-img");
    if (heroBgImg) {
      heroBgImg.style.display = "";
      heroBgImg.src = r.heroImage;
      heroBgImg.onerror = function () {
        heroBgImg.style.display = "none";
      };
    }

    document.getElementById("info-rest-name").textContent = displayName;
    document.getElementById("info-rest-tagline").textContent = r.tagline;
    document.getElementById("info-address").textContent = r.address;
    document.getElementById("info-address-link").href = buildOpenStreetMapUrl(r.mapUrl, r.address);
    document.getElementById("info-hours").textContent = r.workingHours;
    document.getElementById("info-delivery").textContent = r.deliveryInfo;
    document.getElementById("info-phone-row").href = telHref;
    document.getElementById("info-phone").textContent = r.phone;

    var igRaw = String(r.instagram || "").trim();
    document.getElementById("info-instagram-btn").href = buildInstagramUrl(igRaw);
    document.getElementById("info-instagram-handle").textContent =
      /^https?:\/\//i.test(igRaw) ? "صفحة إنستغرام" : "@" + igRaw.replace(/^@/, "");
  }

  /* ==========================================================================
     1. لوحة الأطباق المختارة المتحركة تلقائياً + مزامنة النقاط
     ========================================================================== */
  function getSpotlightMeals() {
    var visible = getVisibleMeals();
    var chosen = visible.filter(function (m) {
      return m.featured === true;
    });
    if (chosen.length > 0) return chosen;

    var fallback = [];
    var seenCats = {};
    visible.forEach(function (m) {
      if (!seenCats[m.categoryId] && fallback.length < 6) {
        seenCats[m.categoryId] = true;
        fallback.push(m);
      }
    });
    return fallback.length ? fallback : visible.slice(0, 6);
  }

  function updateSpotlightDots() {
    var dots = document.querySelectorAll("#spotlight-dots .spotlight-dot");
    dots.forEach(function (d, i) {
      var active = i === state.spotlightIndex;
      d.classList.toggle("is-active", active);
      d.setAttribute("aria-current", active ? "true" : "false");
    });
  }

  function goToSpotlightSlide(index, smooth) {
    var track = document.getElementById("spotlight-track");
    if (!track || state.spotlightCount <= 0) return;

    var targetIndex = ((index % state.spotlightCount) + state.spotlightCount) % state.spotlightCount;
    state.spotlightIndex = targetIndex;
    updateSpotlightDots();

    var slides = track.querySelectorAll(".spotlight-slide");
    var targetSlide = slides[targetIndex];
    if (!targetSlide) return;

    var trackRect = track.getBoundingClientRect();
    var slideRect = targetSlide.getBoundingClientRect();
    var deltaX = slideRect.left - trackRect.left;

    track.scrollBy({
      left: deltaX,
      behavior: smooth !== false ? "smooth" : "auto"
    });
  }

  function stopSpotlightAutoPlay() {
    if (state.spotlightTimer) {
      clearInterval(state.spotlightTimer);
      state.spotlightTimer = null;
    }
    if (state.spotlightResumeTimer) {
      clearTimeout(state.spotlightResumeTimer);
      state.spotlightResumeTimer = null;
    }
  }

  function startSpotlightAutoPlay() {
    stopSpotlightAutoPlay();
    if (state.spotlightCount <= 1) return;
    if (state.activeView !== "menu" || state.activeMeal) return;
    if (state.searchQuery.trim() !== "" || state.sortMode === "featured") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    state.spotlightTimer = setInterval(function () {
      if (state.activeView === "menu" && !state.activeMeal && !document.hidden) {
        goToSpotlightSlide(state.spotlightIndex + 1, true);
      }
    }, 3800);
  }

  function pauseAndScheduleSpotlightResume(delayMs) {
    stopSpotlightAutoPlay();
    state.spotlightResumeTimer = setTimeout(function () {
      startSpotlightAutoPlay();
    }, delayMs || 4500);
  }

  function setupSpotlightObserver() {
    if (spotlightObserver) spotlightObserver.disconnect();
    var track = document.getElementById("spotlight-track");
    if (!track || !("IntersectionObserver" in window)) return;

    spotlightObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var idx = Number(entry.target.getAttribute("data-slide-idx"));
            if (!isNaN(idx) && idx !== state.spotlightIndex) {
              state.spotlightIndex = idx;
              updateSpotlightDots();
            }
          }
        });
      },
      { root: track, threshold: 0.62 }
    );

    track.querySelectorAll(".spotlight-slide").forEach(function (el) {
      spotlightObserver.observe(el);
    });
  }

  function renderSpotlight() {
    var track = document.getElementById("spotlight-track");
    var dots = document.getElementById("spotlight-dots");
    if (!track || !dots) return;

    var items = getSpotlightMeals();
    state.spotlightCount = items.length;
    if (!items.length) {
      updateSpotlightVisibility();
      return;
    }
    if (state.spotlightIndex >= items.length) state.spotlightIndex = 0;

    track.innerHTML = "";
    dots.innerHTML = "";

    var currency = getUiText("currencyLabel", "د.ع");

    items.forEach(function (meal, idx) {
      var slide = document.createElement("article");
      slide.className = "spotlight-slide";
      slide.tabIndex = 0;
      slide.setAttribute("role", "button");
      slide.setAttribute("data-slide-idx", String(idx));

      var info = document.createElement("div");
      info.className = "spotlight-info";

      var catSpan = document.createElement("span");
      catSpan.className = "spotlight-cat-text";
      catSpan.textContent = getCategoryName(meal.categoryId);

      var strong = document.createElement("strong");
      strong.textContent = meal.name;

      var desc = document.createElement("p");
      desc.className = "spotlight-desc";
      desc.textContent = meal.description;

      var bottomRow = document.createElement("div");
      bottomRow.className = "spotlight-bottom-row";

      var priceEl = document.createElement("span");
      priceEl.className = "spotlight-price tabular-nums";
      priceEl.textContent = formatPrice(meal.price) + " " + currency;

      var stars = document.createElement("span");
      stars.className = "spotlight-stars";
      stars.setAttribute("aria-hidden", "true");
      stars.textContent = "★★★★★";

      bottomRow.appendChild(priceEl);
      bottomRow.appendChild(stars);

      info.appendChild(catSpan);
      info.appendChild(strong);
      info.appendChild(desc);
      info.appendChild(bottomRow);

      var visual = document.createElement("div");
      visual.className = "spotlight-visual";

      var plate = document.createElement("div");
      plate.className = "spotlight-plate";
      plate.appendChild(createSafeImage(meal.image, meal.name, meal.name, true));

      var favSlot = document.createElement("div");
      favSlot.className = "spotlight-fav-slot";
      favSlot.appendChild(createHeartButton(meal.id));

      visual.appendChild(plate);
      visual.appendChild(favSlot);

      slide.appendChild(info);
      slide.appendChild(visual);

      slide.addEventListener("click", function () {
        openMealModal(meal);
      });
      slide.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openMealModal(meal);
        }
      });

      track.appendChild(slide);

      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "spotlight-dot" + (idx === state.spotlightIndex ? " is-active" : "");
      dot.setAttribute("aria-label", meal.name);
      dot.addEventListener("click", function () {
        goToSpotlightSlide(idx, true);
        pauseAndScheduleSpotlightResume(5000);
      });
      dots.appendChild(dot);
    });

    setupSpotlightObserver();
    updateSpotlightVisibility();
  }

  /* ==========================================================================
     2. التصنيفات + بطاقات الأطباق
     ========================================================================== */
  function renderCategories() {
    var rail = document.getElementById("categories-grid");
    if (!rail) return;
    rail.innerHTML = "";

    function makeChip(id, name) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-chip" + (state.selectedCategoryId === id ? " is-active" : "");
      btn.textContent = name;
      btn.addEventListener("click", function () {
        state.selectedCategoryId = id;
        renderCategories();
        updateFilterIndicator();
        renderMeals(true);
        btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      });
      return btn;
    }

    rail.appendChild(makeChip("all", getUiText("allCategoryLabel", "الكل")));
    (state.data.categories || []).forEach(function (cat) {
      rail.appendChild(makeChip(cat.id, cat.name));
    });
  }

  function buildMealCard(meal, index, instantReveal) {
    var card = document.createElement("article");
    card.className = "meal-card" + (instantReveal ? " is-revealed" : "");
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.style.transitionDelay = instantReveal ? "0ms" : Math.min((index % 6) * 28, 150) + "ms";

    card.addEventListener("click", function () {
      openMealModal(meal);
    });
    card.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openMealModal(meal);
      }
    });

    var body = document.createElement("div");
    body.className = "meal-card-body";

    var name = document.createElement("h3");
    name.className = "meal-name";
    name.textContent = meal.name;

    var desc = document.createElement("p");
    desc.className = "meal-desc-mini";
    desc.textContent = meal.description;

    var footer = document.createElement("div");
    footer.className = "meal-card-footer";

    var priceGroup = document.createElement("div");
    priceGroup.className = "meal-price-group";

    var price = document.createElement("div");
    price.className = "meal-price tabular-nums";
    price.innerHTML =
      formatPrice(meal.price) + "<span>" + getUiText("currencyLabel", "د.ع") + "</span>";

    var catLabel = document.createElement("span");
    catLabel.className = "meal-cat-inline";
    catLabel.textContent = "· " + getCategoryName(meal.categoryId);

    priceGroup.appendChild(price);
    priceGroup.appendChild(catLabel);

    var cardActions = document.createElement("div");
    cardActions.className = "meal-card-actions";
    cardActions.appendChild(createCardCartControl(meal));
    cardActions.appendChild(createHeartButton(meal.id));

    footer.appendChild(priceGroup);
    footer.appendChild(cardActions);

    body.appendChild(name);
    body.appendChild(desc);
    body.appendChild(footer);

    var photo = document.createElement("div");
    photo.className = "meal-photo";
    photo.appendChild(createSafeImage(meal.image, meal.name, meal.name, index < 8));

    card.appendChild(body);
    card.appendChild(photo);
    return card;
  }

  function setupRevealObserver() {
    if (revealObserver) revealObserver.disconnect();
    var scrollRoot = document.getElementById("app-views");
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".meal-card").forEach(function (c) {
        c.classList.add("is-revealed");
      });
      return;
    }

    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { root: scrollRoot || null, threshold: 0.04, rootMargin: "40px 0px" }
    );

    document.querySelectorAll("#meals-grid .meal-card").forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  function resetAllFilters() {
    state.selectedCategoryId = "all";
    state.sortMode = "default";
    state.searchQuery = "";
    var searchInput = document.getElementById("meal-search-input");
    var clearBtn = document.getElementById("meal-search-clear");
    if (searchInput) searchInput.value = "";
    if (clearBtn) clearBtn.classList.remove("is-visible");
    renderCategories();
    updateFilterIndicator();
    updateSpotlightVisibility();
    renderMeals(true);
  }

  function renderMeals(cascadeNow) {
    var grid = document.getElementById("meals-grid");
    var titleEl = document.getElementById("menu-section-title");
    var countEl = document.getElementById("meals-count-label");
    if (!grid) return;

    var meals = getFilteredMeals();
    var hasSearch = state.searchQuery.trim().length > 0;
    if (titleEl) {
      if (hasSearch) {
        titleEl.textContent = "نتائج البحث";
      } else if (state.sortMode === "featured") {
        titleEl.textContent = "الأطباق المختارة";
      } else {
        titleEl.textContent =
          state.selectedCategoryId === "all"
            ? getUiText("allCategoryLabel", "الكل")
            : getCategoryName(state.selectedCategoryId);
      }
    }
    if (countEl) {
      countEl.textContent = meals.length + " طبق";
    }

    grid.innerHTML = "";

    if (meals.length === 0) {
      var empty = document.createElement("div");
      empty.className = "empty-box";
      empty.innerHTML = "<p>لا توجد أطباق مطابقة للبحث أو التصفية الحالية</p>";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "empty-reset-btn";
      btn.textContent = "عرض جميع الأطباق";
      btn.addEventListener("click", resetAllFilters);
      empty.appendChild(btn);
      grid.appendChild(empty);
      return;
    }

    var instantAll = hasSearch || state.sortMode !== "default";
    meals.forEach(function (meal, index) {
      var card = buildMealCard(meal, index, instantAll);
      grid.appendChild(card);

      if (!instantAll && cascadeNow && index < 10) {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            card.classList.add("is-revealed");
          });
        });
      }
    });

    if (!instantAll) {
      setupRevealObserver();
    }
  }

  /* ==========================================================================
     3. شاشة المفضلة
     ========================================================================== */
  function renderFavorites() {
    var grid = document.getElementById("favorites-grid");
    if (!grid) return;
    grid.innerHTML = "";

    var favMeals = getVisibleMeals().filter(function (m) {
      return isFavorite(m.id);
    });

    if (favMeals.length === 0) {
      var empty = document.createElement("div");
      empty.className = "empty-box";
      empty.innerHTML = "<p></p>";
      empty.querySelector("p").textContent = getUiText("favEmptyText", "قائمة المفضلة فارغة حالياً");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "empty-reset-btn";
      btn.textContent = getUiText("tabMenuLabel", "المنيو");
      btn.addEventListener("click", function () {
        switchAppView("menu");
      });
      empty.appendChild(btn);
      grid.appendChild(empty);
      return;
    }

    favMeals.forEach(function (meal, idx) {
      grid.appendChild(buildMealCard(meal, idx, true));
    });
  }

  /* ==========================================================================
     4. مشاركة الوجبة
     ========================================================================== */
  function shareActiveMeal() {
    var meal = state.activeMeal;
    if (!meal) return;

    var r = state.data.restaurant;
    var currency = getUiText("currencyLabel", "د.ع");
    var shareUrl = window.location.href.split("#")[0] + "#meal=" + encodeURIComponent(meal.id);
    var shareText =
      meal.name +
      " — " +
      formatPrice(meal.price) +
      " " +
      currency +
      "\n" +
      meal.description +
      "\n" +
      r.nameAr +
      " | " +
      r.nameEn;

    if (navigator.share && /^https?:/i.test(window.location.protocol)) {
      navigator
        .share({
          title: meal.name + " - " + r.nameAr,
          text: shareText,
          url: shareUrl
        })
        .catch(function () {});
      return;
    }

    var fullCopy = shareText + "\n" + shareUrl;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(fullCopy)
        .then(function () {
          showAppToast("تم نسخ تفاصيل ورابط الطبق للمشاركة");
        })
        .catch(function () {
          fallbackCopy(fullCopy);
        });
    } else {
      fallbackCopy(fullCopy);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showAppToast("تم نسخ تفاصيل الطبق للمشاركة");
    } catch (e) {
      showAppToast("تعذر النسخ التلقائي");
    }
    document.body.removeChild(ta);
  }

  /* ==========================================================================
     4. شاشة السلة وإتمام الطلب عبر واتساب
     ========================================================================== */
  function loadCustomerProfile() {
    try {
      var raw = localStorage.getItem(CUSTOMER_KEY);
      if (raw) {
        var obj = JSON.parse(raw);
        if (obj && typeof obj === "object") {
          var nameEl = document.getElementById("checkout-name");
          var phoneEl = document.getElementById("checkout-phone");
          var addrEl = document.getElementById("checkout-address");
          var tableEl = document.getElementById("checkout-table");
          if (nameEl && obj.name) nameEl.value = obj.name;
          if (phoneEl && obj.phone) phoneEl.value = obj.phone;
          if (addrEl && obj.address) addrEl.value = obj.address;
          if (tableEl && obj.table) tableEl.value = obj.table;
          if (obj.orderType === "delivery" || obj.orderType === "pickup" || obj.orderType === "dinein") {
            setOrderType(obj.orderType);
          }
        }
      }
    } catch (e) {}
  }

  function saveCustomerProfile() {
    try {
      var payload = {
        name: (document.getElementById("checkout-name") || {}).value || "",
        phone: (document.getElementById("checkout-phone") || {}).value || "",
        address: (document.getElementById("checkout-address") || {}).value || "",
        table: (document.getElementById("checkout-table") || {}).value || "",
        orderType: state.orderType
      };
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function getDeliveryFee() {
    var r = state.data && state.data.restaurant;
    if (!r || r.deliveryFee === undefined || r.deliveryFee === null || isNaN(Number(r.deliveryFee))) {
      return DEFAULT_DELIVERY_FEE;
    }
    return Math.max(0, Number(r.deliveryFee));
  }

  function getActiveDeliveryFee() {
    return state.orderType === "delivery" ? getDeliveryFee() : 0;
  }

  function updateCheckoutTotals() {
    var totalQty = getCartTotalCount();
    var subtotal = getCartTotalAmount();
    var deliveryFee = getActiveDeliveryFee();
    var grandTotal = subtotal + deliveryFee;
    var currency = getUiText("currencyLabel", "د.ع");

    var totalItemsEl = document.getElementById("checkout-total-items");
    var subtotalEl = document.getElementById("checkout-subtotal-price");
    var deliveryRow = document.getElementById("checkout-delivery-row");
    var deliveryPriceEl = document.getElementById("checkout-delivery-price");
    var totalPriceEl = document.getElementById("checkout-total-price");

    if (totalItemsEl) totalItemsEl.textContent = String(totalQty);
    if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal) + " " + currency;
    if (deliveryRow) deliveryRow.classList.toggle("is-hidden", state.orderType !== "delivery");
    if (deliveryPriceEl) {
      deliveryPriceEl.textContent = deliveryFee > 0 ? formatPrice(deliveryFee) + " " + currency : "مجاني";
    }
    if (totalPriceEl) totalPriceEl.textContent = formatPrice(grandTotal) + " " + currency;
  }

  function setOrderType(type) {
    state.orderType = type || "delivery";
    document.querySelectorAll(".order-type-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-order-type") === state.orderType);
    });
    var phoneGroup = document.getElementById("checkout-phone-group");
    var addrGroup = document.getElementById("checkout-address-group");
    var tableGroup = document.getElementById("checkout-table-group");
    if (phoneGroup) {
      phoneGroup.classList.toggle("is-hidden", state.orderType === "dinein");
      phoneGroup.classList.remove("has-error");
    }
    if (addrGroup) {
      addrGroup.classList.toggle("is-hidden", state.orderType !== "delivery");
      addrGroup.classList.remove("has-error");
    }
    if (tableGroup) {
      tableGroup.classList.toggle("is-hidden", state.orderType !== "dinein");
    }
    updateCheckoutTotals();
    hideReadyBox();
  }

  function getOrderTypeArabic(type) {
    if (type === "pickup") return "استلام من المطعم (سفري)";
    if (type === "dinein") return "داخل الصالة";
    return "توصيل (دليفري)";
  }

  function buildWhatsAppOrderText(customer) {
    var r = state.data.restaurant;
    var currency = getUiText("currencyLabel", "د.ع");
    var subtotal = getCartTotalAmount();
    var deliveryFee = getActiveDeliveryFee();
    var grandTotal = subtotal + deliveryFee;

    var lines = [];
    lines.push("السلام عليكم، طلب جديد من " + r.nameAr + " | " + r.nameEn);
    lines.push("━━━━━━━━━━━━━━");
    lines.push("نوع الطلب: " + getOrderTypeArabic(state.orderType));
    lines.push("الاسم: " + customer.name);
    if (state.orderType !== "dinein" && customer.phone) {
      lines.push("الهاتف: " + customer.phone);
    }
    if (state.orderType === "delivery" && customer.address) {
      lines.push("العنوان: " + customer.address);
    } else if (state.orderType === "dinein" && customer.table) {
      lines.push("الطاولة / الأشخاص: " + customer.table);
    }
    lines.push("━━━━━━━━━━━━━━");
    lines.push("الطلبات:");

    state.cart.forEach(function (item, idx) {
      var meal = getMealById(item.mealId);
      if (!meal) return;
      var lineTotal = (Number(meal.price) || 0) * (Number(item.qty) || 0);
      lines.push(
        idx + 1 + ". " + meal.name + " × " + item.qty + " — " + formatPrice(lineTotal) + " " + currency
      );
      if (item.note) {
        lines.push("   ملاحظة: " + item.note);
      }
    });

    lines.push("━━━━━━━━━━━━━━");
    lines.push("عدد الأطباق: " + getCartTotalCount());
    if (state.orderType === "delivery") {
      lines.push("مجموع الأطباق: " + formatPrice(subtotal) + " " + currency);
      lines.push(
        "سعر التوصيل: " + (deliveryFee > 0 ? formatPrice(deliveryFee) + " " + currency : "مجاني")
      );
    }
    lines.push("المجموع الكلي: " + formatPrice(grandTotal) + " " + currency);
    if (customer.notes) {
      lines.push("ملاحظات إضافية: " + customer.notes);
    }
    return lines.join("\n");
  }

  function buildWhatsAppUrl(message) {
    return "https://wa.me/" + getRestaurantWhatsApp() + "?text=" + encodeURIComponent(message);
  }

  function renderCartView(options) {
    pruneUnavailableCartItems();
    var emptyBox = document.getElementById("cart-empty-box");
    var filledWrap = document.getElementById("cart-filled-wrap");
    var clearBtn = document.getElementById("cart-clear-btn");
    var countLabel = document.getElementById("cart-items-count-label");
    var listEl = document.getElementById("cart-items-list");
    if (!emptyBox || !filledWrap || !listEl) return;

    var totalQty = getCartTotalCount();
    var currency = getUiText("currencyLabel", "د.ع");

    if (countLabel) {
      countLabel.textContent = totalQty > 0 ? totalQty + " طبق" : "";
    }

    var isEmpty = state.cart.length === 0;
    emptyBox.classList.toggle("is-hidden", !isEmpty);
    filledWrap.classList.toggle("is-hidden", isEmpty);
    if (clearBtn) clearBtn.classList.toggle("is-hidden", isEmpty);

    if (isEmpty) {
      listEl.innerHTML = "";
      if (!options || !options.keepReadyBox) {
        hideReadyBox();
      }
      return;
    }

    listEl.innerHTML = "";
    state.cart.forEach(function (item, idx) {
      var meal = getMealById(item.mealId);
      if (!meal) return;

      var card = document.createElement("div");
      card.className = "cart-item-card";

      var thumb = document.createElement("div");
      thumb.className = "cart-item-thumb";
      thumb.appendChild(createSafeImage(meal.image, meal.name, meal.name, true));

      var info = document.createElement("div");
      info.className = "cart-item-info";

      var title = document.createElement("h3");
      title.className = "cart-item-name";
      title.textContent = meal.name;
      info.appendChild(title);

      if (item.note) {
        var noteEl = document.createElement("span");
        noteEl.className = "cart-item-note";
        noteEl.textContent = "ملاحظة: " + item.note;
        info.appendChild(noteEl);
      }

      var linePrice = (Number(meal.price) || 0) * (Number(item.qty) || 0);
      var priceEl = document.createElement("span");
      priceEl.className = "cart-item-price tabular-nums";
      priceEl.textContent = formatPrice(linePrice) + " " + currency;
      info.appendChild(priceEl);

      var controls = document.createElement("div");
      controls.className = "cart-item-controls";

      var stepper = document.createElement("div");
      stepper.className = "card-qty-stepper";

      var incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.className = "card-qty-btn";
      incBtn.setAttribute("aria-label", "زيادة الكمية");
      incBtn.textContent = "+";
      incBtn.addEventListener("click", function () {
        state.cart[idx].qty += 1;
        saveCart();
        hideReadyBox();
        updateCartBadge();
        syncCardCartControls(meal.id);
        renderCartView();
      });

      var valEl = document.createElement("span");
      valEl.className = "card-qty-val tabular-nums";
      valEl.textContent = String(item.qty);

      var decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.className = "card-qty-btn";
      decBtn.setAttribute("aria-label", "إنقاص الكمية");
      decBtn.textContent = "−";
      decBtn.addEventListener("click", function () {
        state.cart[idx].qty -= 1;
        if (state.cart[idx].qty <= 0) {
          state.cart.splice(idx, 1);
        }
        saveCart();
        hideReadyBox();
        updateCartBadge();
        syncCardCartControls(meal.id);
        renderCartView();
      });

      stepper.appendChild(incBtn);
      stepper.appendChild(valEl);
      stepper.appendChild(decBtn);

      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "cart-item-remove";
      removeBtn.textContent = "حذف";
      removeBtn.addEventListener("click", function () {
        state.cart.splice(idx, 1);
        saveCart();
        hideReadyBox();
        updateCartBadge();
        syncCardCartControls(meal.id);
        renderCartView();
      });

      controls.appendChild(stepper);
      controls.appendChild(removeBtn);

      card.appendChild(thumb);
      card.appendChild(info);
      card.appendChild(controls);
      listEl.appendChild(card);
    });

    updateCheckoutTotals();
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();
    if (!state.cart.length) {
      showAppToast("السلة فارغة، أضف أطباقاً أولاً");
      return;
    }

    var nameInput = document.getElementById("checkout-name");
    var phoneInput = document.getElementById("checkout-phone");
    var addressInput = document.getElementById("checkout-address");
    var tableInput = document.getElementById("checkout-table");
    var notesInput = document.getElementById("checkout-notes");

    var nameVal = (nameInput.value || "").trim();
    var phoneVal = (phoneInput.value || "").trim();
    var phoneDigits = toAsciiDigits(phoneVal).replace(/[^\d]/g, "");
    var addressVal = (addressInput.value || "").trim();
    var tableVal = (tableInput ? tableInput.value : "").trim();
    var notesVal = (notesInput ? notesInput.value : "").trim();

    var nameField = nameInput.closest(".checkout-field");
    var phoneField = phoneInput.closest(".checkout-field");
    var addrField = addressInput.closest(".checkout-field");

    var firstInvalid = null;
    if (!nameVal) {
      nameField.classList.add("has-error");
      if (!firstInvalid) firstInvalid = nameInput;
    } else {
      nameField.classList.remove("has-error");
    }

    if (state.orderType !== "dinein" && phoneDigits.length < 7) {
      phoneField.classList.add("has-error");
      if (!firstInvalid) firstInvalid = phoneInput;
    } else {
      phoneField.classList.remove("has-error");
    }

    if (state.orderType === "delivery" && !addressVal) {
      addrField.classList.add("has-error");
      if (!firstInvalid) firstInvalid = addressInput;
    } else {
      addrField.classList.remove("has-error");
    }

    if (firstInvalid) {
      firstInvalid.focus();
      showAppToast("يرجى إكمال الحقول المطلوبة");
      return;
    }

    saveCustomerProfile();

    var orderText = buildWhatsAppOrderText({
      name: nameVal,
      phone: phoneVal,
      address: addressVal,
      table: tableVal,
      notes: notesVal
    });
    state.lastOrderText = orderText;

    var waUrl = buildWhatsAppUrl(orderText);
    var readyBox = document.getElementById("whatsapp-ready-box");
    var directLink = document.getElementById("whatsapp-direct-link");
    if (directLink) {
      directLink.href = waUrl;
    }
    if (readyBox) {
      readyBox.classList.remove("is-hidden");
    }

    if (directLink) {
      directLink.click();
    }

    state.cart = [];
    saveCart();
    updateCartBadge();
    syncAllCardCartControls();
    if (notesInput) notesInput.value = "";
    renderCartView({ keepReadyBox: true });
    showAppToast("تم إرسال الطلب عبر واتساب وإفراغ السلة");
  }

  /* ==========================================================================
     5. تبديل شاشات التطبيق + نافذة تفاصيل الوجبة
     ========================================================================== */
  function switchAppView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll(".app-view").forEach(function (v) {
      v.classList.toggle("is-active", v.id === "view-" + viewName);
    });
    document.querySelectorAll("#app-bottom-bar .tab-item").forEach(function (t) {
      t.classList.toggle("is-active", t.getAttribute("data-view") === viewName);
    });

    if (viewName === "favorites") {
      stopSpotlightAutoPlay();
      renderFavorites();
    } else if (viewName === "cart") {
      stopSpotlightAutoPlay();
      renderCartView();
    } else if (viewName === "menu") {
      renderMeals(true);
      updateSpotlightVisibility();
    } else {
      stopSpotlightAutoPlay();
    }

    var viewsEl = document.getElementById("app-views");
    if (viewsEl) {
      viewsEl.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function updateModalOrderSummary() {
    var meal = state.activeMeal;
    if (!meal) return;
    var currency = getUiText("currencyLabel", "د.ع");
    var qty = Math.max(1, Number(state.modalQty) || 1);
    var total = (Number(meal.price) || 0) * qty;

    var qtyEl = document.getElementById("modal-qty-val");
    if (qtyEl) qtyEl.textContent = String(qty);

    var priceEl = document.getElementById("modal-price");
    if (priceEl) {
      priceEl.innerHTML = formatPrice(total) + "<span>" + currency + "</span>";
    }

    var noteEl = document.getElementById("modal-meal-note");
    var noteVal = noteEl ? noteEl.value.trim() : "";
    var waQuick = document.getElementById("modal-wa-quick-link");
    if (waQuick) {
      var r = state.data.restaurant;
      var msg =
        "السلام عليكم، أود طلب من " +
        r.nameAr +
        ":\n• " +
        meal.name +
        " × " +
        qty +
        " — " +
        formatPrice(total) +
        " " +
        currency +
        (noteVal ? "\n• ملاحظة: " + noteVal : "");
      waQuick.href = buildWhatsAppUrl(msg);
    }
  }

  function openMealModal(meal) {
    state.activeMeal = meal;
    state.modalQty = 1;
    stopSpotlightAutoPlay();

    var modal = document.getElementById("meal-modal");
    var dialog = document.getElementById("modal-dialog");
    var imgWrap = document.getElementById("modal-image-wrap");
    var fadeBg = document.getElementById("modal-fade-bg");

    if (!modal) return;
    if (dialog) dialog.style.transform = "";

    imgWrap.innerHTML = "";
    imgWrap.classList.remove("is-zoomed");
    imgWrap.appendChild(createSafeImage(meal.image, meal.name, meal.name, true));

    if (fadeBg) {
      fadeBg.style.display = "";
      fadeBg.src = meal.image || "";
      fadeBg.onerror = function () {
        fadeBg.style.display = "none";
      };
    }

    var catName = getCategoryName(meal.categoryId);
    var currency = getUiText("currencyLabel", "د.ع");
    document.getElementById("modal-category").textContent = catName;
    document.getElementById("modal-title").textContent = meal.name;
    document.getElementById("modal-desc").textContent = meal.description;

    var inlinePrice = document.getElementById("modal-price-inline");
    if (inlinePrice) {
      inlinePrice.textContent = formatPrice(meal.price) + " " + currency;
    }

    var noteInput = document.getElementById("modal-meal-note");
    if (noteInput) noteInput.value = "";

    updateModalOrderSummary();
    syncFavoriteButtons(meal.id);

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeMealModal() {
    var modal = document.getElementById("meal-modal");
    var dialog = document.getElementById("modal-dialog");
    if (!modal) return;
    if (dialog) dialog.style.transform = "";
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    state.activeMeal = null;
    updateSpotlightVisibility();
  }

  function initBottomSheetSwipe() {
    var dragZone = document.getElementById("sheet-drag-zone");
    var dialog = document.getElementById("modal-dialog");
    if (!dragZone || !dialog) return;

    var startY = 0;
    var delta = 0;
    var dragging = false;

    dragZone.addEventListener(
      "touchstart",
      function (e) {
        if (!e.touches || !e.touches.length) return;
        startY = e.touches[0].clientY;
        delta = 0;
        dragging = true;
        dialog.style.transition = "none";
      },
      { passive: true }
    );

    dragZone.addEventListener(
      "touchmove",
      function (e) {
        if (!dragging || !e.touches || !e.touches.length) return;
        var dy = e.touches[0].clientY - startY;
        if (dy > 0) {
          delta = dy;
          dialog.style.transform = "translate3d(0, " + dy + "px, 0)";
        }
      },
      { passive: true }
    );

    dragZone.addEventListener("touchend", function () {
      if (!dragging) return;
      dragging = false;
      dialog.style.transition = "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)";
      if (delta > 85) closeMealModal();
      else dialog.style.transform = "";
      setTimeout(function () {
        dialog.style.transition = "";
      }, 280);
    });
  }

  function checkDeepLinkMeal() {
    var hash = window.location.hash || "";
    if (hash.indexOf("#meal=") === 0) {
      var targetId = decodeURIComponent(hash.slice(6));
      var found = getVisibleMeals().find(function (m) {
        return m.id === targetId;
      });
      if (found) {
        openMealModal(found);
      }
    }
  }

  function bindEvents() {
    document.querySelectorAll("#app-bottom-bar .tab-item").forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchAppView(tab.getAttribute("data-view"));
      });
    });

    var headerLogoBtn = document.getElementById("header-logo-wrap");
    if (headerLogoBtn) {
      headerLogoBtn.addEventListener("click", function () {
        switchAppView("info");
      });
    }

    var filterBtn = document.getElementById("quick-filter-btn");
    var filterPanel = document.getElementById("filter-panel");
    if (filterBtn && filterPanel) {
      filterBtn.addEventListener("click", function () {
        state.filterPanelOpen = !state.filterPanelOpen;
        filterPanel.classList.toggle("is-open", state.filterPanelOpen);
        filterBtn.classList.toggle("is-open", state.filterPanelOpen);
        filterBtn.setAttribute("aria-expanded", state.filterPanelOpen ? "true" : "false");
      });
    }

    document.querySelectorAll("#filter-sort-chips .filter-sort-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.sortMode = btn.getAttribute("data-sort") || "default";
        updateFilterIndicator();
        updateSpotlightVisibility();
        renderMeals(true);
      });
    });

    var resetBtn = document.getElementById("filter-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        resetAllFilters();
        showAppToast("تمت إعادة ضبط التصفية");
      });
    }

    var searchInput = document.getElementById("meal-search-input");
    var clearBtn = document.getElementById("meal-search-clear");
    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        state.searchQuery = e.target.value || "";
        if (clearBtn) clearBtn.classList.toggle("is-visible", state.searchQuery.length > 0);
        updateSpotlightVisibility();
        renderMeals(true);
      });
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          searchInput.blur();
          var mealsStage = document.querySelector(".meals-stage");
          if (mealsStage) mealsStage.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        state.searchQuery = "";
        if (searchInput) searchInput.value = "";
        clearBtn.classList.remove("is-visible");
        updateSpotlightVisibility();
        renderMeals(true);
      });
    }

    var spotlightStage = document.getElementById("spotlight-stage");
    if (spotlightStage) {
      spotlightStage.addEventListener("mouseenter", stopSpotlightAutoPlay);
      spotlightStage.addEventListener("mouseleave", startSpotlightAutoPlay);
      spotlightStage.addEventListener(
        "touchstart",
        function () {
          stopSpotlightAutoPlay();
        },
        { passive: true }
      );
      spotlightStage.addEventListener(
        "touchend",
        function () {
          pauseAndScheduleSpotlightResume(4500);
        },
        { passive: true }
      );
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopSpotlightAutoPlay();
      else updateSpotlightVisibility();
    });

    var modal = document.getElementById("meal-modal");
    var imgWrap = document.getElementById("modal-image-wrap");
    document.getElementById("modal-close-btn").addEventListener("click", closeMealModal);
    document.getElementById("modal-done-btn").addEventListener("click", function () {
      if (!state.activeMeal) {
        closeMealModal();
        return;
      }
      var noteEl = document.getElementById("modal-meal-note");
      var noteVal = noteEl ? noteEl.value.trim() : "";
      var addedMeal = state.activeMeal;
      addToCart(addedMeal, state.modalQty, noteVal);
      closeMealModal();
      showAppToast("تمت إضافة " + addedMeal.name + " إلى السلة");
    });

    var qtyDecBtn = document.getElementById("modal-qty-dec");
    var qtyIncBtn = document.getElementById("modal-qty-inc");
    var mealNoteInput = document.getElementById("modal-meal-note");
    if (qtyDecBtn) {
      qtyDecBtn.addEventListener("click", function () {
        if (state.modalQty > 1) {
          state.modalQty -= 1;
          updateModalOrderSummary();
        }
      });
    }
    if (qtyIncBtn) {
      qtyIncBtn.addEventListener("click", function () {
        state.modalQty += 1;
        updateModalOrderSummary();
      });
    }
    if (mealNoteInput) {
      mealNoteInput.addEventListener("input", updateModalOrderSummary);
    }

    document.getElementById("modal-share-btn").addEventListener("click", shareActiveMeal);

    var topShareBtn = document.getElementById("modal-top-share-btn");
    if (topShareBtn) topShareBtn.addEventListener("click", shareActiveMeal);

    var modalRestCard = document.getElementById("modal-rest-card");
    if (modalRestCard) {
      modalRestCard.addEventListener("click", function () {
        closeMealModal();
        switchAppView("info");
      });
    }

    document.getElementById("modal-fav-btn").addEventListener("click", function () {
      if (state.activeMeal) {
        toggleFavorite(state.activeMeal.id);
      }
    });
    imgWrap.addEventListener("click", function () {
      imgWrap.classList.toggle("is-zoomed");
    });
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeMealModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.activeMeal) closeMealModal();
    });

    /* أحداث شاشة السلة وإتمام الطلب عبر واتساب */
    var cartClearBtn = document.getElementById("cart-clear-btn");
    if (cartClearBtn) {
      cartClearBtn.addEventListener("click", function () {
        state.cart = [];
        saveCart();
        updateCartBadge();
        syncAllCardCartControls();
        renderCartView();
        showAppToast("تم إفراغ السلة");
      });
    }

    var cartBrowseBtn = document.getElementById("cart-browse-btn");
    if (cartBrowseBtn) {
      cartBrowseBtn.addEventListener("click", function () {
        switchAppView("menu");
      });
    }

    var cartAddMoreBtn = document.getElementById("cart-add-more-btn");
    if (cartAddMoreBtn) {
      cartAddMoreBtn.addEventListener("click", function () {
        switchAppView("menu");
      });
    }

    document.querySelectorAll(".order-type-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setOrderType(btn.getAttribute("data-order-type"));
      });
    });

    ["checkout-name", "checkout-phone", "checkout-address"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", function () {
          var field = el.closest(".checkout-field");
          if (field) field.classList.remove("has-error");
          hideReadyBox();
        });
      }
    });

    var checkoutForm = document.getElementById("checkout-form");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", handleCheckoutSubmit);
    }

    var copyOrderBtn = document.getElementById("whatsapp-copy-btn");
    if (copyOrderBtn) {
      copyOrderBtn.addEventListener("click", function () {
        var text = state.lastOrderText;
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(text)
            .then(function () {
              showAppToast("تم نسخ تفاصيل الطلب بنجاح");
            })
            .catch(function () {
              fallbackCopy(text);
            });
        } else {
          fallbackCopy(text);
        }
      });
    }

    initBottomSheetSwipe();
  }

  function init() {
    state.data = loadMenuData();
    state.favorites = loadFavorites();
    state.cart = loadCart();
    pruneUnavailableCartItems();
    renderRestaurantInfo();
    renderSpotlight();
    renderCategories();
    updateFilterIndicator();
    renderMeals(true);
    updateFavoriteBadge();
    updateCartBadge();
    loadCustomerProfile();
    bindEvents();
    checkDeepLinkMeal();
    startSpotlightAutoPlay();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
