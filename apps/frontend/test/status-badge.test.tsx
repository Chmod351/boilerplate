import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  getStatusBadgeLabel,
  StatusBadge,
} from "../src/shared/StatusBadge";

void describe("frontend starter tests", () => {
  void test("renders a status component with accessible semantics", () => {
    const markup = renderToStaticMarkup(<StatusBadge status="ready" />);

    assert.match(markup, /role="status"/);
    assert.match(markup, />Ready</);
  });

  void test("maps error state to its user-facing message", () => {
    assert.equal(getStatusBadgeLabel("error"), "Something went wrong");
  });
});
