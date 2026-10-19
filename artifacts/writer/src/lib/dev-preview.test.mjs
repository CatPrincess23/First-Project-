import assert from "node:assert/strict";
import test from "node:test";
import { resetStalePreviewEntry } from "./dev-preview.ts";

function preview(pathname, { embedded = true, search = "", hash = "" } = {}) {
  const entries = new Map();
  const self = {};
  const browser = {
    self,
    top: embedded ? {} : self,
    location: { pathname, search, hash },
    sessionStorage: {
      getItem: (key) => entries.get(key) ?? null,
      setItem: (key, value) => entries.set(key, value),
    },
    history: {
      replaceState: (_state, _title, path) => {
        browser.location.pathname = path;
      },
    },
  };
  return browser;
}

test("a stale embedded sign-in entry opens the landing page once", () => {
  const browser = preview("/sign-in");
  assert.equal(resetStalePreviewEntry(browser, "/"), true);
  assert.equal(browser.location.pathname, "/");
  browser.location.pathname = "/sign-in";
  assert.equal(resetStalePreviewEntry(browser, "/"), false);
  assert.equal(browser.location.pathname, "/sign-in");
});

test("normal browsers and auth callbacks are never redirected", () => {
  for (const browser of [
    preview("/sign-in", { embedded: false }),
    preview("/sign-in", { search: "?redirect_url=%2Fdocuments" }),
    preview("/sign-in", { hash: "#callback" }),
    preview("/sign-in/factor-one"),
  ]) {
    const original = browser.location.pathname;
    assert.equal(resetStalePreviewEntry(browser, "/"), false);
    assert.equal(browser.location.pathname, original);
  }
});

test("landing and dashboard entries stay in place", () => {
  for (const path of ["/", "/documents", "/editor/42"]) {
    const browser = preview(path);
    assert.equal(resetStalePreviewEntry(browser, "/"), false);
    assert.equal(browser.location.pathname, path);
    browser.location.pathname = "/sign-in";
    assert.equal(resetStalePreviewEntry(browser, "/"), false);
  }
});

test("artifact base paths are preserved", () => {
  const browser = preview("/writer/sign-in/");
  assert.equal(resetStalePreviewEntry(browser, "/writer/"), true);
  assert.equal(browser.location.pathname, "/writer/");
});
