/* prisma/seed.ts */
import { PrismaClient } from "@prisma/client";
import { faker } from "@faker-js/faker";
import * as argon2 from "argon2";
import { ta } from "zod/v4/locales";

const prisma = new PrismaClient();

async function main() {
  // roles
  const [publicRole, authRole, adminRole] = await Promise.all([
    prisma.role.upsert({ where: { name: "public" },        update: {}, create: { name: "public" } }),
    prisma.role.upsert({ where: { name: "authenticated" }, update: {}, create: { name: "authenticated" } }),
    prisma.role.upsert({ where: { name: "admin" },         update: {}, create: { name: "admin" } }),
  ]);

  // permissions
  const up = (roleId: string, resource: string, action: string, allowed = true) =>
    prisma.permission.upsert({
      where: { roleId_resource_action: { roleId, resource, action } },
      update: { allowed },
      create: { roleId, resource, action, allowed },
    });

  await up(publicRole.id, "article", "read");
  for (const a of ["create", "read", "update", "delete"]) {
    await up(authRole.id, "article", a);
    await up(adminRole.id, "article", a);
  }

  // users
  const adminPass = await argon2.hash("admin123");
  const userPass  = await argon2.hash("user123");

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: { email: "admin@example.com", password: adminPass, roleId: adminRole.id },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: { email: "user@example.com", password: userPass, roleId: authRole.id },
  });

  // optional: seed some tags & articles
  const tagNews = await prisma.tag.upsert({
    where: { name: "news" }, update: {}, create: { name: "news" },
  });
  const tagTech = await prisma.tag.upsert({
    where: { name: "tech" }, update: {}, create: { name: "tech" },
  });

  /// articles
  await prisma.article.createMany({
    data: Array.from({ length: 100 }).map(() => ({
      title: faker.lorem.sentence({ min: 3, max: 8 }),
      body: faker.lorem.paragraphs({ min: 1, max: 2 }),
      status: faker.helpers.arrayElement(["DRAFT", "REVIEW", "PUBLISHED"]),
      ownerId: user.id,
    //   tags: { connect: [{ id: tagNews.id }, { id: tagTech.id }] },
      published: faker.datatype.boolean(),
      createdAt: faker.date.past(),
      updatedAt: new Date(),
    })),
  });

  console.log("✅ Seeded roles, permissions, users, sample tags/articles");
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
