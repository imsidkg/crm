import { db } from "./client.js";
import { pricingRules } from "./schema.js";

async function main() {
  await db.insert(pricingRules).values([
    {
      id: "00000000-0000-0000-0000-000000000001",
      productType: "tshirt",
      minQty: 10,
      maxQty: 49,
      fabricTier: "budget",
      baseUnitPrice: "200",
      printLocationsIncluded: 1,
      extraPrintLocationSurcharge: "50",
      rushMultiplier: "1.2",
    },
    {
      id: "00000000-0000-0000-0000-000000000002",
      productType: "tshirt",
      minQty: 50,
      maxQty: 199,
      fabricTier: "standard",
      baseUnitPrice: "180",
      printLocationsIncluded: 1,
      extraPrintLocationSurcharge: "40",
      rushMultiplier: "1.1",
    },
    {
      id: "00000000-0000-0000-0000-000000000003",
      productType: "hoodie",
      minQty: 10,
      maxQty: 99,
      fabricTier: "standard",
      baseUnitPrice: "550",
      printLocationsIncluded: 1,
      extraPrintLocationSurcharge: "120",
      rushMultiplier: "1.15",
    },
    {
      id: "00000000-0000-0000-0000-000000000004",
      productType: "hoodie",
      minQty: 100,
      maxQty: 499,
      fabricTier: "premium",
      baseUnitPrice: "480",
      printLocationsIncluded: 2,
      extraPrintLocationSurcharge: "90",
      rushMultiplier: "1.05",
    },
    {
      id: "00000000-0000-0000-0000-000000000005",
      productType: "cap",
      minQty: 20,
      maxQty: 149,
      fabricTier: "budget",
      baseUnitPrice: "260",
      printLocationsIncluded: 1,
      extraPrintLocationSurcharge: "60",
      rushMultiplier: "1.18",
    },
  ]);

  // eslint-disable-next-line no-console
  console.log("Seeded pricing_rules");
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Error seeding pricing_rules", err);
  process.exit(1);
});

