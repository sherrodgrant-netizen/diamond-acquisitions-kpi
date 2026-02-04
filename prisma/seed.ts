import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@diamondacquisitions.com" },
    update: {},
    create: {
      email: "admin@diamondacquisitions.com",
      password: adminPassword,
      name: "Admin User",
      role: "ADMIN",
    },
  });
  console.log("Created admin:", admin.email);

  // Create agent users
  const agentPassword = await bcrypt.hash("agent123", 12);
  const agents = [
    { name: "John Smith", email: "john@diamondacquisitions.com" },
    { name: "Sarah Johnson", email: "sarah@diamondacquisitions.com" },
    { name: "Mike Williams", email: "mike@diamondacquisitions.com" },
    { name: "Emily Davis", email: "emily@diamondacquisitions.com" },
  ];

  for (const agentData of agents) {
    const agent = await prisma.user.upsert({
      where: { email: agentData.email },
      update: {},
      create: {
        email: agentData.email,
        password: agentPassword,
        name: agentData.name,
        role: "AGENT",
      },
    });
    console.log("Created agent:", agent.email);

    // Create deals for each agent
    const dealStages = ["Prospect", "Under Contract", "Closed Won", "Closed Lost"];
    const addresses = [
      "123 Main Street",
      "456 Oak Avenue",
      "789 Pine Road",
      "321 Elm Street",
      "654 Maple Drive",
      "987 Cedar Lane",
    ];

    for (let i = 0; i < 5; i++) {
      const dealValue = Math.floor(Math.random() * 400000) + 200000;
      const commission = dealValue * 0.03;
      const stage = dealStages[Math.floor(Math.random() * dealStages.length)];
      const address = addresses[Math.floor(Math.random() * addresses.length)];

      await prisma.deal.create({
        data: {
          salesforceId: `SF-DEAL-${agent.id}-${i}`,
          userId: agent.id,
          propertyAddress: `${address}, City, ST`,
          dealValue,
          commission,
          stage,
          closedDate: stage === "Closed Won" ? new Date() : null,
        },
      });
    }
    console.log(`Created 5 deals for ${agent.name}`);

    // Create leads for each agent
    const leadSources = ["Zillow", "Realtor.com", "Referral", "Cold Call", "Website"];
    const leadStatuses = ["New", "Contacted", "Qualified", "Converted", "Lost"];

    for (let i = 0; i < 8; i++) {
      await prisma.lead.create({
        data: {
          salesforceId: `SF-LEAD-${agent.id}-${i}`,
          userId: agent.id,
          name: `Lead ${i + 1} for ${agent.name.split(" ")[0]}`,
          source: leadSources[Math.floor(Math.random() * leadSources.length)],
          status: leadStatuses[Math.floor(Math.random() * leadStatuses.length)],
          responseTime: Math.floor(Math.random() * 120) + 5,
        },
      });
    }
    console.log(`Created 8 leads for ${agent.name}`);

    // Create activities for each agent
    const activityTypes = ["Call", "Email", "Appointment", "Showing"];

    for (let i = 0; i < 10; i++) {
      const type = activityTypes[Math.floor(Math.random() * activityTypes.length)];
      const daysAgo = Math.floor(Math.random() * 30);

      await prisma.activity.create({
        data: {
          salesforceId: `SF-ACT-${agent.id}-${i}`,
          userId: agent.id,
          type,
          subject: `${type} with client`,
          completedAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
        },
      });
    }
    console.log(`Created 10 activities for ${agent.name}`);
  }

  console.log("\nSeeding complete!");
  console.log("\nDemo Accounts:");
  console.log("  Admin: admin@diamondacquisitions.com / admin123");
  console.log("  Agent: john@diamondacquisitions.com / agent123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
