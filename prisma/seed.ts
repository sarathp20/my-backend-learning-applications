// prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Clear existing data
  await prisma.project.deleteMany()

  // Seed your real IBM projects
  await prisma.project.createMany({
    data: [
      {
        title:       'Record & Replay',
        description: 'React UI enabling users to capture and retrigger integration flow messages across MQ and DB2 backends. First-of-its-kind on IBM App Connect SaaS.',
        tags:        ['React', 'TypeScript', 'MQ', 'DB2'],
        featured:    true,
      },
      {
        title:       'Remote Runtime Management',
        description: 'React UI allowing enterprise users to monitor and control distributed integration runtimes from a single control plane.',
        tags:        ['React', 'TypeScript', 'WebSockets'],
        featured:    false,
      },
      {
        title:       'Team Dashboard',
        description: 'Internal dashboard built with React, TypeScript, and tRPC that improved operational efficiency by 20%.',
        tags:        ['React', 'TypeScript', 'tRPC', 'Node.js'],
        featured:    false,
      },
    ],
  })

  console.log('✅ Database seeded')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())