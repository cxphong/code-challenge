import { prisma } from "../db.js";
import type { Prisma } from "@prisma/client";

export type ListFilters = {
  q?: string;
  status?: "DRAFT" | "REVIEW" | "PUBLISHED";
  tag?: string;            // tag name to filter by
  published?: boolean;
};

export async function createArticle(input: {
  title: string;
  body?: string | null;
  tags?: string[];         // array of tag NAMES
  status?: "DRAFT" | "REVIEW" | "PUBLISHED";
  published?: boolean;
  ownerId?: string;        // if you set owner
}) {
  const { tags = [], ...rest } = input;

  return prisma.article.create({
    data: {
      ...rest,
      // only send relation block if there are tags
      ...(tags.length
        ? {
            tags: {
              connectOrCreate: [...new Set(tags)].map((name) => ({
                where: { name },         // requires Tag.name @unique
                create: { name },
              })),
            },
          }
        : {}),
    },
    include: { tags: true }, // return tags in response
  });
}

export async function listArticles(
  filters: ListFilters,
  paging: { skip: number; take: number }
) {
  const where: Prisma.ArticleWhereInput = {
    AND: [
      filters.q
        ? {
            OR: [
              { title: { contains: filters.q, mode: "insensitive" } },
              { body:  { contains: filters.q, mode: "insensitive" } },
            ],
          }
        : {},
      filters.status ? { status: filters.status } : {},
      typeof filters.published === "boolean" ? { published: filters.published } : {},
      // IMPORTANT: relation filter, not scalar-list
      filters.tag ? { tags: { some: { name: filters.tag } } } : {},
    ],
  };

  const [items, total] = await prisma.$transaction([
    prisma.article.findMany({
      where,
      skip: paging.skip,
      take: paging.take,
      orderBy: { createdAt: "desc" },
      include: { tags: true },
    }),
    prisma.article.count({ where }),
  ]);

  return { items, total };
}

export async function getArticle(id: string) {
  return prisma.article.findUnique({
    where: { id },
    include: { tags: true },
  });
}

export async function updateArticle(
  id: string,
  data: Partial<{
    title: string;
    body?: string | null;
    tags: string[]; // full replacement of tag NAMES if provided
    status: "DRAFT" | "REVIEW" | "PUBLISHED";
    published: boolean;
  }>
) {
  const { tags, ...rest } = data;

  // If tags provided, we replace the set (disconnect missing, connect/create new)
  if (tags) {
    const uniqueTags = [...new Set(tags)];
    const current = await prisma.article.findUnique({
      where: { id },
      select: { tags: { select: { name: true } } },
    });
    if (!current) return null;

    const currentNames = new Set(current.tags.map((t) => t.name));
    const newNames = new Set(uniqueTags);

    const toDisconnect = [...currentNames]
      .filter((name) => !newNames.has(name))
      .map((name) => ({ name }));

    const connectOrCreate = uniqueTags.map((name) => ({
      where: { name },
      create: { name },
    }));

    return prisma.article.update({
      where: { id },
      data: {
        ...rest,
        tags: {
          // remove ones not in the new list
          ...(toDisconnect.length ? { disconnect: toDisconnect } : {}),
          // add or create new
          ...(connectOrCreate.length ? { connectOrCreate } : {}),
        },
      },
      include: { tags: true },
    });
  }

  // No tag change: just update scalar fields
  return prisma.article.update({
    where: { id },
    data: rest,
    include: { tags: true },
  });
}

export async function deleteArticle(id: string) {
  return prisma.article.delete({ where: { id } });
}