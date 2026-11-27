import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';

/**
 * Parses a JSON array file and assigns deterministic `id` and `order` values
 * so contributors can add entries without manually maintaining unique IDs.
 */
function parseJsonArray(text: string): Array<Record<string, unknown>> {
  const parsed: unknown = JSON.parse(text);
  if (!Array.isArray(parsed)) {
    throw new Error('Expected a JSON array in collection file');
  }

  return parsed.map((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new Error(`Expected an object entry at index ${index}`);
    }
    const record = item as Record<string, unknown>;
    return {
      ...record,
      id:
        typeof record.id === 'string' && record.id.length > 0
          ? record.id
          : String(index).padStart(4, '0'),
      order: typeof record.order === 'number' ? record.order : index,
    };
  });
}

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format');

const logs = defineCollection({
  loader: file('src/data/logs.json', { parser: parseJsonArray }),
  schema: z.object({
    date: isoDateSchema,
    category: z.enum(['RELEASE', 'NEWS', 'CONFERENCE', 'POST', 'PAPER']),
    text: z.string().min(1),
    url: z.string().url().optional(),
    isNew: z.boolean().default(false),
    order: z.number().int().nonnegative(),
  }),
});

const archives = defineCollection({
  loader: file('src/data/archives.json', { parser: parseJsonArray }),
  schema: z.object({
    category: z.enum(['works', 'talk', 'music', 'video', 'paper']),
    title: z.string().min(1),
    subtitle: z.string().optional(),
    meta: z.string().optional(),
    url: z.string().url().optional(),
    linkLabel: z.string().optional(),
    wide: z.boolean().default(false),
    thumbnail: z.string().min(1).optional(),
    order: z.number().int().nonnegative(),
  }),
});

const blogs = defineCollection({
  loader: file('src/data/blogs.json', { parser: parseJsonArray }),
  schema: z.object({
    date: isoDateSchema,
    title: z.string().min(1),
    url: z.string().url(),
    order: z.number().int().nonnegative(),
  }),
});

const social = defineCollection({
  loader: file('src/data/social.json', { parser: parseJsonArray }),
  schema: z.object({
    url: z.string().url(),
    order: z.number().int().nonnegative(),
  }),
});

export const collections = { logs, archives, blogs, social };
