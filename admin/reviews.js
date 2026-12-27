(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const tokenInput = $("#adminToken");
  const status = $("#adminStatus");
  const list = $("#pendingReviews");
  const loadButton = $("#loadReviews");
  const count = $("#pendingCount");
  let pending = [];

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = String(text);
    return element;
  }

  function token() { return tokenInput.value.trim(); }

  async function request(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token()}`,
        ...(options.headers || {})
      },
      cache: "no-store"
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`);
    return result;
  }

  function render() {
    list.replaceChildren();
    count.textContent = `${pending.length} PENDING`;
    if (!pending.length) {
      list.append(node("p", "empty", "There are no pending reviews."));
      return;
    }
    pending.forEach((review) => {
      const article = node("article", "admin-review");
      const top = node("div", "review-top");
      const identity = node("div", "");
      identity.append(node("div", "review-name", review.name || "Customer"));
      identity.append(node("div", "review-meta", `${review.product_name || "General VELORA review"} · ${review.created_at || "Date not available"}`));
      top.append(identity, node("span", "review-stars", "★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))));
      article.append(top, node("p", "review-body", review.review || ""));
      const actions = node("div", "admin-actions");
      [
        { action: "approve", label: "Approve & publish", className: "" },
        { action: "reject", label: "Reject", className: "reject" }
      ].forEach((item) => {
        const button = node("button", item.className, item.label);
        button.type = "button";
        button.addEventListener("click", () => moderate(review.id, item.action, button));
        actions.append(button);
      });
      article.append(actions);
      list.append(article);
    });
  }

  async function load() {
    if (!token()) {
      status.textContent = "Enter your admin token first.";
      tokenInput.focus();
      return;
    }
    loadButton.disabled = true;
    status.textContent = "Loading pending reviews…";
    try {
      const result = await request("/api/moderate");
      pending = Array.isArray(result.reviews) ? result.reviews : [];
      render();
      status.textContent = `Loaded ${pending.length} pending ${pending.length === 1 ? "review" : "reviews"}.`;
    } catch (error) {
      status.textContent = error.message || "Unable to load reviews.";
    } finally {
      loadButton.disabled = false;
    }
  }

  async function moderate(id, action, button) {
    button.disabled = true;
    status.textContent = action === "approve" ? "Approving review…" : "Rejecting review…";
    try {
      await request("/api/moderate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action })
      });
      status.textContent = action === "approve" ? "Review approved and published." : "Review rejected.";
      await load();
    } catch (error) {
      status.textContent = error.message || "Unable to update this review.";
      button.disabled = false;
    }
  }

  loadButton.addEventListener("click", load);
  tokenInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") load();
  });
})();
