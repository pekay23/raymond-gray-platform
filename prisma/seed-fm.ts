/**
 * Sample FM data so the new portal screens aren't empty.
 *   bun prisma/seed-fm.ts   (idempotent — safe to re-run)
 */
import { config } from "dotenv";
config();
config({ path: ".env.local", override: false });
import { prisma } from "../src/lib/prisma";

async function main() {
  // Skill categories
  const skills: [string, string][] = [
    ["Electrical", "#025575"],
    ["Mechanical", "#5F7081"],
    ["HVAC", "#2A7A8A"],
    ["Plumbing", "#1B314C"],
    ["Fire & Safety", "#C95B55"],
  ];
  for (const [name, color] of skills) {
    await prisma.skill.upsert({ where: { name }, update: { color }, create: { name, color } });
  }

  // A corporate client
  const company = await prisma.company.upsert({
    where: { slug: "cantonments-tower" },
    update: {},
    create: {
      name: "Cantonments Tower",
      slug: "cantonments-tower",
      industry: "Commercial Real Estate",
      status: "ACTIVE",
      email: "ops@cantonments.example",
      phone: "+233 30 000 0000",
      address: "Cantonments, Accra",
    },
  });

  let facilityId: string | null = null;
  if ((await prisma.facility.count({ where: { companyId: company.id } })) === 0) {
    const tower = await prisma.facility.create({
      data: { companyId: company.id, name: "Tower A", type: "Office", city: "Accra", latitude: 5.5731, longitude: -0.1769 },
    });
    facilityId = tower.id;
    await prisma.facility.create({ data: { companyId: company.id, name: "Car Park & Plant Room", type: "Plant", city: "Accra" } });
    await prisma.equipment.createMany({
      data: [
        { companyId: company.id, facilityId: tower.id, name: "Chiller Unit 1", category: "HVAC", status: "OPERATIONAL", assetTag: "RG-HVAC-001" },
        { companyId: company.id, facilityId: tower.id, name: "Standby Generator 250kVA", category: "Generator", status: "NEEDS_ATTENTION", assetTag: "RG-GEN-001" },
        { companyId: company.id, facilityId: tower.id, name: "Addressable Fire Panel", category: "Fire & Safety", status: "OPERATIONAL", assetTag: "RG-FIRE-001" },
      ],
    });
  } else {
    facilityId = (await prisma.facility.findFirst({ where: { companyId: company.id }, select: { id: true } }))?.id ?? null;
  }

  const tech = await prisma.user.findFirst({ where: { role: "TECHNICIAN" }, select: { id: true } });
  if (tech) {
    const tagged = await prisma.skill.findMany({ where: { name: { in: ["Electrical", "HVAC"] } }, select: { id: true } });
    await prisma.user.update({ where: { id: tech.id }, data: { skills: { set: tagged.map((s) => ({ id: s.id })) } } });
  }

  if ((await prisma.task.count()) === 0) {
    await prisma.task.create({
      data: { ref: "TSK-0001", title: "Quarterly chiller service", type: "PLANNED", priority: "MEDIUM", status: tech ? "ASSIGNED" : "OPEN", companyId: company.id, facilityId, assigneeId: tech?.id ?? null },
    });
    await prisma.task.create({
      data: { ref: "TSK-0002", title: "Standby generator won't start", type: "REACTIVE", priority: "URGENT", status: "OPEN", companyId: company.id, facilityId },
    });
  }

  console.log("✓ FM sample data seeded.");
}

main()
  .then(() => prisma.$disconnect())
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
