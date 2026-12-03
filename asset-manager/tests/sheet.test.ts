import { describe, expect, it } from "vitest";
import { findHeader, cellDate, normaliseErp, normaliseLocation, cellNumber, categoryFromSheet } from "@/lib/sheet";

describe("findHeader", () => {
  it("finds the monthly laptop header on row 2 and maps its columns", () => {
    const rows = [
      [null, null, 20, 21],
      ["Business Unit", "Asset Number Pro Ctrl", "Minor Category", "Asset Description", "Asset Type",
        "Serial Number", "Tag Number", "ERP Units", "In service date", "Years Old", "Current Cost",
        "Net Book Value", "Fund", "Cost Center", "Project Number", "Custodian Notes IT",
        "Further Comments IT", "Status", "Potential Loss to Clarify", "ICT for Disposal"],
    ];
    const h = findHeader(rows)!;
    expect(h.index).toBe(1);
    expect(h.mapping).toMatchObject({
      erp_number: 1, category: 2, name: 3, serial: 5, asset_tag: 6, purchase_date: 8,
      purchase_cost: 10, book_value: 11, custodian: 15, comments: 16, status: 17, flag_loss: 18, flag_disposal: 19,
    });
  });

  it("recognises the ERP 'Assets In Service Report' layout", () => {
    const rows = [[], [], [], [], [], [],
      ["Business Unit", "Asset Number", "Major Category", "Minor Category", "Asset Ownership", "Asset Description",
        "Asset Type", "Tag Number", "Serial Number", "Model", "Location", "Transaction Date", "In service date",
        "Units", "Current Cost", "Net Book Value", "Employee Name"]];
    const h = findHeader(rows)!;
    expect(h.index).toBe(6);
    expect(h.mapping).toMatchObject({ model: 9, location: 10, custodian: 16 });
  });

  it("returns null for sheets that are not asset lists", () => {
    expect(findHeader([["Business Unit: ", "XYZ"], ["Department: ", "All"]])).toBeNull();
  });
});

describe("cell normalisers", () => {
  it("parses dates in Excel and ERP text formats", () => {
    expect(cellDate(new Date(Date.UTC(2021, 9, 7)))).toBe("2021-10-07");
    expect(cellDate("01-Apr-2004")).toBe("2004-04-01");
    expect(cellDate("not a date")).toBeNull();
  });
  it("normalises ERP numbers and locations", () => {
    expect(normaliseErp("MOZ40:000000003142")).toBe("3142");
    expect(normaliseErp(2330)).toBe("2330");
    expect(normaliseErp("42900.0")).toBe("42900");
    expect(normaliseLocation("ORG-XX-ABC.GF.Maputo")).toBe("Maputo");
  });
  it("parses numbers defensively", () => {
    expect(cellNumber("1,394.24")).toBe(1394.24);
    expect(cellNumber(" ")).toBeNull();
    expect(cellNumber(null)).toBeNull();
  });
  it("infers categories", () => {
    expect(categoryFromSheet("Desktops", "OPTIPLEX 7010")).toBe("Desktop");
    expect(categoryFromSheet("Laptops Retired", null)).toBe("Laptop");
  });
});
