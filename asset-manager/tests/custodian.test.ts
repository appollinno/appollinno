import { describe, expect, it } from "vitest";
import { parseCustodian, decideStatus, personKey, guessManufacturer } from "@/lib/custodian";

// Fictional names, real note formats from the monthly inventory sheets.
describe("parseCustodian", () => {
  it.each([
    ["Ana Tembe v.15/10/26 [CM]", { person: "Ana Tembe", verifiedOn: "15/10/26", verifiedBy: "CM" }],
    ["Rui Cossa - Signed ACN v.31/01 [AM]", { person: "Rui Cossa", acnSigned: true, verifiedBy: "AM" }],
    ["JOANA LANGA (ACN signed Verif AM 26/9/24)", { person: "Joana Langa", acnSigned: true }],
    ["Ms. Vera Guambe - v.15/10/26 [CM]", { person: "Vera Guambe" }],
    ["Ivo Nhaca to return old laptop v.15/10/26 [CM]", { person: "Ivo Nhaca", pendingReturn: true }],
    ["Paula Mabunda 24-02", { person: "Paula Mabunda" }],
    ["Tomás Mondlane-Silva v.20/09 [AM]", { person: "Tomás Mondlane-Silva" }],
  ])("person: %s", (raw, expected) => {
    expect(parseCustodian(raw)).toMatchObject({ location: null, ...expected });
  });

  it.each([
    ["ICT Office v.16/11/26 [CM]", "ICT Office"],
    ["ICT", "ICT Office"],
    ["ICT 29.05.2026", "ICT Office"],
    ["Return to the ICT", "ICT Office"],
    ["ICT warehouse v.15/10/26 [CM]", "ICT Warehouse"],
    ["In custody - Maputo Office v.19/06 [AM]", "Maputo Office"],
    ["ICT Office (screen damaged by previous user) v.01/10 [AM]", "ICT Office"],
  ])("location: %s", (raw, loc) => {
    expect(parseCustodian(raw)).toMatchObject({ person: null, location: loc });
  });

  it("names the holder at a sub-office", () => {
    expect(parseCustodian("Pemba Office  - Gil v.15/10/26 [CM]")).toMatchObject({
      location: "Pemba Sub-Office",
      person: "Gil",
    });
  });

  it("flags lost and unclear entries without inventing a person", () => {
    expect(parseCustodian("LOST")).toMatchObject({ lost: true, person: null });
    expect(parseCustodian("(Formerly with Someone Else) - ITC to clarify").person).toBeNull();
    expect(parseCustodian(null).person).toBeNull();
  });
});

describe("decideStatus", () => {
  it("maps sheet statuses, including the usual misspellings", () => {
    expect(decideStatus({ status: "Operational" })).toBe("Ready to Deploy");
    expect(decideStatus({ status: "New" })).toBe("Ready to Deploy");
    expect(decideStatus({ status: "Demaged" })).toBe("Damaged");
    expect(decideStatus({ status: "Dameged" })).toBe("Damaged");
    expect(decideStatus({ status: "Baterry issues" })).toBe("Out for Diagnosis");
    expect(decideStatus({ status: "Obsolete" })).toBe("Obsolete");
    expect(decideStatus({ status: "Unknown" })).toBe("Pending Verification");
  });
  it("lets the loss/disposal flags override the status column", () => {
    expect(decideStatus({ status: "Operational", flagLoss: true })).toBe("Lost / Stolen");
    expect(decideStatus({ status: "Obsolete", comments: "Presumably Lost" })).toBe("Lost / Stolen");
    expect(decideStatus({ status: "Operational", flagDisposal: true })).toBe("Disposed");
  });
});

describe("helpers", () => {
  it("normalises person keys across accents and case", () => {
    expect(personKey("Tomás  ZÁNDAMELA")).toBe(personKey("tomas zandamela"));
  });
  it("guesses manufacturers", () => {
    expect(guessManufacturer("Lati 7420/Core i7")).toBe("Dell");
    expect(guessManufacturer("Laptop HP ProBook 440 G")).toBe("HP");
    expect(guessManufacturer("Laptop Lenovo Thinkbook 14-i7")).toBe("Lenovo");
  });
});
