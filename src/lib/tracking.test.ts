import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  DEFAULT_GTM_ID,
  GAICC_CONTENT_CATEGORY,
  GAICC_CONTENT_NAME,
  GAICC_ITEM_ID,
  claimPurchaseEventOnce,
  pushAndRedirect,
  pushDataLayer,
  resolveGtmId,
  trackPurchase,
  // @ts-expect-error Node native TS test runner requires explicit .ts extension
} from "./tracking.ts";

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  clear() {
    this.map.clear();
  }
}

const originalWindow = (globalThis as { window?: unknown }).window;

beforeEach(() => {
  const storage = new MemoryStorage();
  (globalThis as { window?: unknown }).window = {
    dataLayer: [],
    sessionStorage: storage,
  };
});

afterEach(() => {
  if (originalWindow === undefined) {
    delete (globalThis as { window?: unknown }).window;
  } else {
    (globalThis as { window?: unknown }).window = originalWindow;
  }
});

describe("GTM container ID resolution", () => {
  it("defaults to GTM-T26L4MZX when env is undefined", () => {
    assert.equal(resolveGtmId(undefined), DEFAULT_GTM_ID);
    assert.equal(resolveGtmId(undefined), "GTM-T26L4MZX");
  });

  it("disables GTM when NEXT_PUBLIC_GTM_ID is empty", () => {
    assert.equal(resolveGtmId(""), "");
    assert.equal(resolveGtmId("   "), "");
  });
});

describe("Lead event", () => {
  it("pushes one Lead event with exact payload and redirects", async () => {
    (globalThis.window as { google_tag_manager?: Record<string, unknown> }).google_tag_manager = { "GTM-T26L4MZX": {} };
    let redirectedTo = "";

    pushAndRedirect(
      "Lead",
      {
        content_name: GAICC_CONTENT_NAME,
        content_category: GAICC_CONTENT_CATEGORY,
        lead_type: "hrd_corp_claim",
        num_items: 2,
      },
      { email: "Alice@Example.com", phone: "+60123456789", name: "Alice Tan" },
      "/gaicc/register/received?ref=REG-123",
      50,
      (url) => {
        redirectedTo = url;
      },
    );

    const dl = globalThis.window.dataLayer!;
    assert.equal(dl.length, 1);
    assert.equal(dl[0].event, "Lead");
    assert.equal(typeof dl[0].event_id, "string");
    assert.equal(dl[0].content_name, "GAICC AI Governance Conference 2027");
    assert.equal(dl[0].content_category, "gaicc_conference");
    assert.equal(dl[0].lead_type, "hrd_corp_claim");
    assert.equal(dl[0].num_items, 2);
    assert.deepEqual(dl[0].user_data, {
      email: "alice@example.com",
      phone: "+60123456789",
      country: "",
      first_name: "Alice",
      last_name: "Tan",
    });

    // Simulate GTM invoking eventCallback
    (dl[0].eventCallback as () => void)();
    assert.equal(redirectedTo, "/gaicc/register/received?ref=REG-123");
  });
});

describe("begin_checkout event", () => {
  it("clears ecommerce, pushes begin_checkout, and redirects even when GTM is blocked", async () => {
    // No window.google_tag_manager (simulates ad blocker / blocked GTM)
    let redirectedTo = "";

    pushAndRedirect(
      "begin_checkout",
      {
        content_name: GAICC_CONTENT_NAME,
        content_category: GAICC_CONTENT_CATEGORY,
        value: 1176,
        currency: "MYR",
        num_items: 2,
        ecommerce: {
          value: 1176,
          currency: "MYR",
          items: [{ item_id: GAICC_ITEM_ID, item_name: GAICC_CONTENT_NAME, price: 588, quantity: 2 }],
        },
      },
      { email: "bob@example.com", phone: "+60198765432", name: "Bob Lim" },
      "https://checkout.stripe.com/c/pay/cs_test_123",
      500,
      (url) => {
        redirectedTo = url;
      },
    );

    const dl = globalThis.window.dataLayer!;
    assert.equal(dl.length, 2);
    assert.deepEqual(dl[0], { ecommerce: null });
    assert.equal(dl[1].event, "begin_checkout");
    assert.equal(dl[1].value, 1176);
    assert.equal(dl[1].currency, "MYR");
    assert.equal(dl[1].num_items, 2);

    await new Promise((r) => setTimeout(r, 20));
    assert.equal(redirectedTo, "https://checkout.stripe.com/c/pay/cs_test_123");
  });
});

describe("Purchase event", () => {
  it("fires once per sessionId and ignores reloads or empty session ids", () => {
    const first = trackPurchase({
      sessionId: "cs_test_paid_001",
      value: 588,
      currency: "MYR",
      seats: 1,
      userData: { email: "buyer@example.com", phone: "+60111222333", country: "MY", name: "Chong Wei" },
    });
    assert.equal(first, true);

    const dl = globalThis.window.dataLayer!;
    assert.equal(dl.length, 2);
    assert.deepEqual(dl[0], { ecommerce: null });
    assert.equal(dl[1].event, "Purchase");
    assert.equal(dl[1].event_id, "cs_test_paid_001");
    assert.equal(dl[1].transaction_id, "cs_test_paid_001");
    assert.equal(dl[1].value, 588);
    assert.equal(dl[1].currency, "MYR");
    assert.equal(dl[1].num_items, 1);
    assert.deepEqual(dl[1].user_data, {
      email: "buyer@example.com",
      phone: "+60111222333",
      country: "MY",
      first_name: "Chong",
      last_name: "Wei",
    });

    // Reload / second call with same sessionId → must not fire again
    const second = trackPurchase({
      sessionId: "cs_test_paid_001",
      value: 588,
      currency: "MYR",
      seats: 1,
    });
    assert.equal(second, false);
    assert.equal(dl.length, 2);

    // Empty sessionId → fires nothing
    assert.equal(claimPurchaseEventOnce(""), false);
  });

  it("is safe when window is missing (SSR)", () => {
    delete (globalThis as { window?: unknown }).window;
    assert.doesNotThrow(() => {
      pushDataLayer("Lead", "evt-ssr", { content_name: GAICC_CONTENT_NAME });
    });
    assert.equal(claimPurchaseEventOnce("cs_test_ssr"), false);
  });
});
