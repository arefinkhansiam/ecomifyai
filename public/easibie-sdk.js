(function (global) {
  "use strict";

  var listeners = {};
  var state = {
    version: "1.0.0",
    initialized: false,
    productId: null,
    variant: null,
    origin: null,
    modalEl: null,
  };

  function emit(event, payload) {
    var list = listeners[event] || [];
    for (var i = 0; i < list.length; i++) {
      try {
        list[i](payload);
      } catch (e) {
        console.error("[Easibie SDK] listener error", e);
      }
    }
  }

  function resolveOrigin() {
    if (state.origin) return state.origin;
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (scripts[i].src && scripts[i].src.indexOf("easibie") !== -1) {
        return new URL(scripts[i].src).origin;
      }
    }
    return window.location.origin;
  }

  function closeModal() {
    if (state.modalEl) {
      state.modalEl.remove();
      state.modalEl = null;
      emit("close", { productId: state.productId });
    }
  }

  function openModal(productId) {
    var id = productId || state.productId;
    if (!id) {
      emit("error", { message: "Missing productId" });
      return;
    }
    closeModal();
    var origin = resolveOrigin();
    var url = origin + "/ar/view/" + encodeURIComponent(id);
    if (state.variant) {
      url += "?variant=" + encodeURIComponent(state.variant);
    }

    var wrap = document.createElement("div");
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.style.cssText =
      "position:fixed;inset:0;z-index:2147483647;background:rgba(11,18,32,0.84);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;";

    var frameWrap = document.createElement("div");
    frameWrap.style.cssText =
      "position:relative;width:min(460px,100%);height:min(820px,92vh);border-radius:20px;overflow:hidden;background:#000;box-shadow:0 32px 80px -24px rgba(0,0,0,0.6);";

    var iframe = document.createElement("iframe");
    iframe.src = url;
    iframe.allow = "camera; xr-spatial-tracking; gyroscope; accelerometer";
    iframe.style.cssText = "width:100%;height:100%;border:0;display:block;";

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close Easibie Try-On");
    closeBtn.innerHTML = "&times;";
    closeBtn.style.cssText =
      "position:absolute;top:12px;right:12px;width:40px;height:40px;border-radius:999px;border:0;background:rgba(255,255,255,0.92);color:#111;font-size:22px;cursor:pointer;font-weight:600;z-index:2;";
    closeBtn.onclick = closeModal;

    frameWrap.appendChild(iframe);
    frameWrap.appendChild(closeBtn);
    wrap.appendChild(frameWrap);
    document.body.appendChild(wrap);
    state.modalEl = wrap;
    emit("open", { productId: id });
  }

  global.Easibie = {
    init: function (opts) {
      opts = opts || {};
      state.productId = opts.productId || null;
      state.origin = opts.origin || resolveOrigin();
      state.variant = opts.variant || null;
      state.initialized = true;
      emit("ready", { productId: state.productId });
      return Promise.resolve({ ok: true });
    },
    loadProduct: function (productId) {
      state.productId = productId;
      return fetch(resolveOrigin() + "/api/public/widget-config?productId=" + encodeURIComponent(productId))
        .then(function (r) {
          if (!r.ok) throw new Error("Product unavailable");
          return r.json();
        });
    },
    open: openModal,
    close: closeModal,
    setVariant: function (variant) {
      state.variant = variant;
      emit("variantChange", { variant: variant });
    },
    getStatus: function () {
      return {
        version: state.version,
        initialized: state.initialized,
        productId: state.productId,
        variant: state.variant,
        isOpen: !!state.modalEl,
      };
    },
    on: function (event, cb) {
      if (!listeners[event]) listeners[event] = [];
      listeners[event].push(cb);
      return function () {
        listeners[event] = (listeners[event] || []).filter(function (fn) {
          return fn !== cb;
        });
      };
    },
  };
})(window);
