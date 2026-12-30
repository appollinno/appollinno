import { describe, expect, it } from "vitest";
import { cleanEmail, cleanText, readJsonObject } from "@/lib/validation";
import { searchable } from "@/lib/utils";

const request = (body: string) => new Request("http://localhost", { method: "POST", body });

describe("validation", () => {
  it("accepts only JSON objects of a sensible size", async () => {
    expect(await readJsonObject(request('{"a":1}'))).toEqual({ a: 1 });
    for (const bad of ["null", "[]", '"x"', "{", JSON.stringify({ a: "x".repeat(20_001) })]) {
      expect(await readJsonObject(request(bad))).toBeNull();
    }
  });

  it("trims text and removes line breaks that could forge log lines", () => {
    expect(cleanText("  Jane\nDoe ", 20)).toBe("Jane Doe");
    expect(cleanText("a\nb", 20, { multiline: true })).toBe("a\nb");
    for (const bad of ["  ", "x".repeat(21), 5, null, { x: 1 }]) expect(cleanText(bad, 20)).toBeNull();
  });

  it("needs an email with a domain", () => {
    expect(cleanEmail(" jane@example.com ")).toBe("jane@example.com");
    for (const bad of ["a@b", "jane", "a b@c.d", 5]) expect(cleanEmail(bad)).toBeNull();
  });

  it("searches without accents", () => {
    expect(searchable("Tarrazú")).toBe("tarrazu");
  });
});
