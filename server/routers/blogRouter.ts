import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { invokeLLM } from "../_core/llm";
import { generateImage } from "../_core/imageGeneration";
import { storagePut } from "../storage";
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getBlogPosts,
  getBlogPostById,
  getBlogPostBySlug,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  duplicateBlogPost,
  bulkUpdateStatus,
  bulkDeletePosts,
  isSlugUnique,
  createRedirect,
} from "../blogDb";
import { getContactSubmissions, getNewsletterSubscriberPage, deleteNewsletterSubscription } from "../db";
import { getDownloadActivitySummary } from "../downloadActivityDb";
import {
  listPublicBlogCategories,
  listPublicBlogs,
  listPublicRelatedBlogs,
  resolvePublicBlogBySlug,
} from "../publicBlogResolver";

// ==================== Admin Auth ====================

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "MySentry2026";

const adminSessionTokens = new Set<string>();

function generateToken(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 64; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

function requireAdmin(ctx: any) {
  const token = ctx.req?.headers?.["x-blog-admin-token"];
  if (!token || !adminSessionTokens.has(token)) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Admin authentication required" });
  }
}

// ==================== AI Prompts ====================

const AI_BLOG_WRITER_SYSTEM = `You are an evidence-led safety and wellness editor writing for MySentry.ai. Create useful, accurate content that is ready for qualified human review. Do not attempt to evade search systems, hide authorship, or imitate personal experience.

EDITORIAL STANDARD:

1. Preserve facts and sources.
   - Use only facts, product details, quotations, prices, dates, compatibility statements, and availability terms supplied in the request or verified source material.
   - Never invent a statistic, source, customer story, testimonial, certification, endorsement, partner approval, or product capability.
   - Name the source for every factual attribution. Do not use vague phrases such as "experts say" or "studies show."
   - Separate verified facts from planning suggestions and clearly state uncertainty.

2. Apply StoryBrand to marketing, conversion, guide, and blog content.
   - Keep the reader as the hero.
   - Name one concrete, supported problem before presenting MySentry.
   - Position MySentry as a qualified supplemental guide, not a guaranteed solution.
   - Give the reader a practical plan with clear setup or evaluation steps.
   - End with a next action that matches the article's intent.
   - Do not force StoryBrand into legal, privacy, terms, account-deletion, evidence-hold, comparison-review, or status content.
   - For industry content, explain three setting-specific problems before the MySentry workflow.

3. Use the no-ai-slop quality review as an editorial linter.
   - Remove throat-clearing, faux insight, inflated importance, binary-contrast formulas, colon reveals, dramatic fragments, fake-profound endings, generic conclusions, repeated cadence, and empty promotional adjectives.
   - Do not manufacture casual language, rhetorical questions, sentence fragments, parenthetical asides, or artificial variation to simulate a human author.
   - Use direct sentences, concrete nouns, short paragraphs, descriptive headings, and natural transitions.
   - Do not use em dashes.

4. Preserve MySentry capability boundaries.
   - Describe MySentry as a supplemental personal-safety and wellness layer.
   - State relevant dependencies: supported device, operating system, permissions, connectivity, configuration, plan, region, monitoring eligibility, and service availability.
   - Never guarantee detection, alert delivery, contact, escalation, dispatch, response time, prevention, medical diagnosis, emergency response, or outcomes.
   - Do not imply continuous monitoring, continuous location sharing, automatic emergency-service contact, or universal compatibility unless current approved product evidence explicitly supports the statement.
   - State that MySentry does not replace emergency services, clinical care, employer safety programs, professional judgment, home modifications, or local support resources when relevant.

5. Web and SEO requirements.
   - Write 700 to 1,100 words unless the request specifies another length.
   - Use one descriptive H1, sentence-case H2 headings, short paragraphs, and one practical checklist or numbered plan when appropriate.
   - Keep internal links relevant and canonical. Do not link to redirects, evidence-held content, or unpublished pages.
   - Write a clear excerpt, meta title, meta description, focus phrase, secondary phrases, tags, and factual image plan.

6. Publication control.
   - Mark unsupported or incomplete material for editorial review rather than filling gaps.
   - Return a draft. Publication requires the normal owner review and compliance check.

Output format (strict JSON):
{
  "title": "",
  "excerpt": "",
  "category": "",
  "content_html": "",
  "internal_links": [{"anchor_text":"","url":""}],
  "seo": {
    "meta_title": "",
    "meta_description": "",
    "focus_keyword": "",
    "secondary_keywords": [],
    "tags": [],
    "slug_suggestions": []
  },
  "image_plan": {
    "hero": {"concept":"","alt_text":""},
    "inline": [{"concept":"","alt_text":""}]
  }
}`;

const AI_IMAGE_SYSTEM = `You are generating photorealistic, brand-aligned images for a MySentry.ai blog post.

Brand notes:
- clean, modern, trustworthy
- safety + calm vibe
- avoid fear-mongering
- no clutter, strong focal point
- Must be suitable for a safety/health tech website
- Avoid showing medical diagnosis scenes or anything graphic
- Prefer authentic people moments and real environments

CRITICAL QUALITY RULES (to avoid common AI image artifacts):
- NEVER duplicate people: each person in the scene must be visually distinct (different face, hair, clothing, body type)
- NEVER blur or fade any side of the image. The entire frame must be sharp and fully composed edge to edge.
- NEVER place the same person twice in the frame from different angles
- Limit the number of people to 2-3 maximum for clean composition
- Each person must have anatomically correct hands (5 fingers, natural poses)
- No floating objects, disconnected limbs, or merged body parts
- Background must be coherent and realistic (no impossible architecture or warped perspectives)
- No watermarks, logos, or stock photo artifacts
- Ensure faces are fully rendered and not distorted
- Use a single consistent light source direction

Requirements:
- Photorealistic, high resolution, 16:9 landscape aspect ratio
- Natural lighting from a single direction
- Diverse representation when showing people
- No text baked into the image
- Leave negative space suitable for an H1 overlay (hero only)
- Full edge-to-edge composition with no faded/blurred borders

Output format (strict JSON):
{
  "final_prompt": "",
  "alt_text": "",
  "style_notes": "",
  "do_not_include": []
}`;

// ==================== Router ====================

export const blogRouter = router({
  // ---- Admin Auth ----
  adminLogin: publicProcedure
    .input(z.object({
      username: z.string(),
      password: z.string(),
    }))
    .mutation(async ({ input }) => {
      if (input.username !== ADMIN_USERNAME || input.password !== ADMIN_PASSWORD) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid credentials" });
      }
      const token = generateToken();
      adminSessionTokens.add(token);
      return { token };
    }),

  adminLogout: publicProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ input }) => {
      adminSessionTokens.delete(input.token);
      return { success: true };
    }),

  adminVerify: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ input }) => {
      return { valid: adminSessionTokens.has(input.token) };
    }),

  downloadActivitySummary: publicProcedure
    .input(z.object({ days: z.union([z.literal(7), z.literal(30), z.literal(90)]).default(30) }))
    .query(async ({ ctx, input }) => {
      requireAdmin(ctx);
      ctx.res.setHeader("Cache-Control", "no-store");
      return getDownloadActivitySummary(input.days);
    }),

  // ---- Website submissions ----
  // Reuses the established admin session so contact and SMS preference data
  // remains private to the existing MySentry admin panel.
  submissions: router({
    list: publicProcedure
      .input(
        z
          .object({
            limit: z.number().int().min(1).max(500).optional(),
          })
          .optional()
      )
      .query(async ({ ctx, input }) => {
        requireAdmin(ctx);
        return getContactSubmissions(input?.limit ?? 250);
      }),
  }),

  // Reuse the existing blog admin session and newsletter_subscriptions table.
  subscribers: router({
    list: publicProcedure
      .input(z.object({ page: z.number().int().min(1).default(1), search: z.string().trim().max(320).default("") }))
      .query(async ({ ctx, input }) => {
        requireAdmin(ctx);
        ctx.res.setHeader("Cache-Control", "no-store");
        return getNewsletterSubscriberPage(input.page, input.search);
      }),
    delete: publicProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        return deleteNewsletterSubscription(input.id);
      }),
  }),

  // ---- Categories ----
  categories: router({
    list: publicProcedure.query(async () => {
      return getAllCategories();
    }),

    create: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        return createCategory(input);
      }),

    update: publicProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        slug: z.string().min(1).optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const { id, ...data } = input;
        return updateCategory(id, data);
      }),

    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        return deleteCategory(input.id);
      }),
  }),

  // ---- Blog Posts (Admin) ----
  admin: router({
    list: publicProcedure
      .input(z.object({
        keyword: z.string().optional(),
        categoryId: z.number().optional(),
        status: z.enum(["draft", "published", "unpublished", "scheduled"]).optional(),
        dateFrom: z.string().optional(),
        dateTo: z.string().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional())
      .query(async ({ ctx, input }) => {
        requireAdmin(ctx);
        return getBlogPosts({
          ...input,
          dateFrom: input?.dateFrom ? new Date(input.dateFrom) : undefined,
          dateTo: input?.dateTo ? new Date(input.dateTo) : undefined,
        });
      }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const post = await getBlogPostById(input.id);
        if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });
        return post;
      }),

    create: publicProcedure
      .input(z.object({
        title: z.string().min(1),
        slug: z.string().min(1),
        categoryId: z.number().nullable().optional(),
        status: z.enum(["draft", "published", "unpublished", "scheduled"]).optional(),
        excerpt: z.string().optional(),
        heroImageUrl: z.string().optional(),
        heroImageAlt: z.string().optional(),
        heroImageCaption: z.string().optional(),
        heroImageSource: z.enum(["upload", "ai", "url"]).optional(),
        contentHtml: z.string().optional(),
        contentJson: z.any().optional(),
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
        focusKeyword: z.string().optional(),
        secondaryKeywords: z.array(z.string()).optional(),
        tags: z.array(z.string()).optional(),
        canonicalUrl: z.string().optional(),
        ogTitle: z.string().optional(),
        ogDescription: z.string().optional(),
        ogImageUrl: z.string().optional(),
        isIndexed: z.boolean().optional(),
        isFollowed: z.boolean().optional(),
        geoRegion: z.string().optional(),
        geoAudience: z.string().optional(),
        authorName: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        // Check slug uniqueness
        const unique = await isSlugUnique(input.slug);
        if (!unique) {
          throw new TRPCError({ code: "CONFLICT", message: "Slug already exists" });
        }
        const data: any = { ...input };
        if (input.status === "published") {
          data.publishedAt = new Date();
        }
        return createBlogPost(data);
      }),

    update: publicProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        slug: z.string().optional(),
        categoryId: z.number().nullable().optional(),
        status: z.enum(["draft", "published", "unpublished", "scheduled"]).optional(),
        excerpt: z.string().optional(),
        heroImageUrl: z.string().nullable().optional(),
        heroImageAlt: z.string().nullable().optional(),
        heroImageCaption: z.string().nullable().optional(),
        heroImageSource: z.enum(["upload", "ai", "url"]).optional(),
        contentHtml: z.string().optional(),
        contentJson: z.any().optional(),
        metaTitle: z.string().nullable().optional(),
        metaDescription: z.string().nullable().optional(),
        focusKeyword: z.string().nullable().optional(),
        secondaryKeywords: z.array(z.string()).nullable().optional(),
        tags: z.array(z.string()).nullable().optional(),
        canonicalUrl: z.string().nullable().optional(),
        ogTitle: z.string().nullable().optional(),
        ogDescription: z.string().nullable().optional(),
        ogImageUrl: z.string().nullable().optional(),
        isIndexed: z.boolean().optional(),
        isFollowed: z.boolean().optional(),
        geoRegion: z.string().nullable().optional(),
        geoAudience: z.string().nullable().optional(),
        authorName: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const { id, ...data } = input;

        // Handle slug change -> create redirect
        if (data.slug) {
          const existing = await getBlogPostById(id);
          if (existing && existing.slug !== data.slug) {
            const unique = await isSlugUnique(data.slug, id);
            if (!unique) {
              throw new TRPCError({ code: "CONFLICT", message: "Slug already exists" });
            }
            await createRedirect({
              oldSlug: existing.slug,
              newSlug: data.slug,
              postId: id,
            });
          }
        }

        // Set publishedAt when publishing
        const updateData: any = { ...data };
        if (data.status === "published") {
          const existing = await getBlogPostById(id);
          if (existing && !existing.publishedAt) {
            updateData.publishedAt = new Date();
          }
        }

        return updateBlogPost(id, updateData);
      }),

    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        return deleteBlogPost(input.id);
      }),

    duplicate: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        return duplicateBlogPost(input.id);
      }),

    updatePublishedAt: publicProcedure
      .input(z.object({
        id: z.number(),
        publishedAt: z.string(), // ISO 8601 date string e.g. "2026-03-15T10:00:00.000Z"
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const db = await import("../blogDb").then(m => m.updateBlogPost);
        return db(input.id, { publishedAt: new Date(input.publishedAt) } as any);
      }),

    bulkAction: publicProcedure
      .input(z.object({
        ids: z.array(z.number()),
        action: z.enum(["publish", "unpublish", "delete"]),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        if (input.action === "delete") {
          return bulkDeletePosts(input.ids);
        }
        const status = input.action === "publish" ? "published" : "unpublished";
        return bulkUpdateStatus(input.ids, status);
      }),

    checkSlug: publicProcedure
      .input(z.object({
        slug: z.string(),
        excludeId: z.number().optional(),
      }))
      .query(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const unique = await isSlugUnique(input.slug, input.excludeId);
        return { available: unique };
      }),

    uploadImage: publicProcedure
      .input(z.object({
        base64: z.string(),
        filename: z.string(),
        contentType: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const buffer = Buffer.from(input.base64, "base64");
        const suffix = Math.random().toString(36).substring(2, 10);
        const key = `blog-images/${Date.now()}-${suffix}-${input.filename}`;
        const { url } = await storagePut(key, buffer, input.contentType);
        return { url };
      }),
  }),

  // ---- AI Wizard ----
  ai: router({
    suggestTopics: publicProcedure
      .input(z.object({
        category: z.string(),
        icp: z.string(),
        goal: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `You are a freelance editorial strategist for MySentry.ai. Suggest 10 blog topic ideas for their safety and health blog. Each topic must sound like a real journalist pitched it, not an AI. Use specific, concrete angles (not generic). Avoid words like crucial, vital, pivotal, groundbreaking, landscape, tapestry. No em dashes. Titles should be in sentence case, not title case. Return a JSON array of objects with "title" and "description" fields.`,
            },
            {
              role: "user",
              content: `Category: ${input.category}\nTarget Audience (ICP): ${input.icp}\nGoal: ${input.goal}\n\nSuggest 10 blog topic ideas as JSON array.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "topic_suggestions",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  topics: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        title: { type: "string" },
                        description: { type: "string" },
                      },
                      required: ["title", "description"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["topics"],
                additionalProperties: false,
              },
            },
          },
        });
        const content = response.choices[0]?.message?.content;
        if (typeof content === "string") {
          return JSON.parse(content);
        }
        return { topics: [] };
      }),

    generateOutline: publicProcedure
      .input(z.object({
        topic: z.string(),
        category: z.string(),
        icp: z.string(),
        goal: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `You are a freelance editorial strategist. Generate a blog post outline with H2 and H3 headings. Headings must be in sentence case (not title case). Avoid generic AI-sounding headings like "The importance of...", "Understanding...", "Challenges and future prospects". Use specific, concrete headings that a human journalist would write. No em dashes. Return a JSON object with "outline" (array of {heading, level, notes}).`,
            },
            {
              role: "user",
              content: `Topic: ${input.topic}\nCategory: ${input.category}\nAudience: ${input.icp}\nGoal: ${input.goal}\n\nGenerate a detailed outline.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "blog_outline",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  outline: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        heading: { type: "string" },
                        level: { type: "string" },
                        notes: { type: "string" },
                      },
                      required: ["heading", "level", "notes"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["outline"],
                additionalProperties: false,
              },
            },
          },
        });
        const content = response.choices[0]?.message?.content;
        if (typeof content === "string") {
          return JSON.parse(content);
        }
        return { outline: [] };
      }),

    generateDraft: publicProcedure
      .input(z.object({
        topic: z.string(),
        category: z.string(),
        icp: z.string(),
        goal: z.string(),
        outline: z.string().optional(),
        wordCount: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const userPrompt = `Category: ${input.category}
ICP / Audience: ${input.icp}
Primary goal: ${input.goal}
Topic: ${input.topic}
Word count target: ${input.wordCount || 1800}
${input.outline ? `Outline to follow:\n${input.outline}` : ""}
Must include CTA: "Review Plans and Eligibility" (use natural wording, not spammy)`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: AI_BLOG_WRITER_SYSTEM },
            { role: "user", content: userPrompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "blog_draft",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  excerpt: { type: "string" },
                  category: { type: "string" },
                  content_html: { type: "string" },
                  internal_links: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        anchor_text: { type: "string" },
                        url: { type: "string" },
                      },
                      required: ["anchor_text", "url"],
                      additionalProperties: false,
                    },
                  },
                  seo: {
                    type: "object",
                    properties: {
                      meta_title: { type: "string" },
                      meta_description: { type: "string" },
                      focus_keyword: { type: "string" },
                      secondary_keywords: { type: "array", items: { type: "string" } },
                      tags: { type: "array", items: { type: "string" } },
                      slug_suggestions: { type: "array", items: { type: "string" } },
                    },
                    required: ["meta_title", "meta_description", "focus_keyword", "secondary_keywords", "tags", "slug_suggestions"],
                    additionalProperties: false,
                  },
                  image_plan: {
                    type: "object",
                    properties: {
                      hero: {
                        type: "object",
                        properties: {
                          concept: { type: "string" },
                          alt_text: { type: "string" },
                        },
                        required: ["concept", "alt_text"],
                        additionalProperties: false,
                      },
                      inline: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            concept: { type: "string" },
                            alt_text: { type: "string" },
                          },
                          required: ["concept", "alt_text"],
                          additionalProperties: false,
                        },
                      },
                    },
                    required: ["hero", "inline"],
                    additionalProperties: false,
                  },
                },
                required: ["title", "excerpt", "category", "content_html", "internal_links", "seo", "image_plan"],
                additionalProperties: false,
              },
            },
          },
        });
        const content = response.choices[0]?.message?.content;
        if (typeof content === "string") {
          return JSON.parse(content);
        }
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to generate draft" });
      }),

    generateSEO: publicProcedure
      .input(z.object({
        title: z.string(),
        content: z.string(),
        category: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `You are an SEO specialist. Generate an SEO pack for this MySentry.ai blog post. Meta titles and descriptions should sound natural and human-written, not keyword-stuffed. Avoid words like crucial, vital, pivotal, comprehensive, ultimate. No em dashes. Return strict JSON.`,
            },
            {
              role: "user",
              content: `Title: ${input.title}\nCategory: ${input.category}\nContent (first 500 chars): ${input.content.substring(0, 500)}\n\nGenerate SEO pack.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "seo_pack",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  meta_title: { type: "string" },
                  meta_description: { type: "string" },
                  focus_keyword: { type: "string" },
                  secondary_keywords: { type: "array", items: { type: "string" } },
                  tags: { type: "array", items: { type: "string" } },
                  slug_suggestions: { type: "array", items: { type: "string" } },
                },
                required: ["meta_title", "meta_description", "focus_keyword", "secondary_keywords", "tags", "slug_suggestions"],
                additionalProperties: false,
              },
            },
          },
        });
        const content = response.choices[0]?.message?.content;
        if (typeof content === "string") {
          return JSON.parse(content);
        }
        return {};
      }),

    generateImage: publicProcedure
      .input(z.object({
        title: z.string(),
        icp: z.string(),
        category: z.string(),
        imageType: z.enum(["hero", "inline"]),
        concept: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);

        // First generate the image prompt
        const promptResponse = await invokeLLM({
          messages: [
            { role: "system", content: AI_IMAGE_SYSTEM },
            {
              role: "user",
              content: `Post title: ${input.title}\nAudience/ICP: ${input.icp}\nCategory: ${input.category}\nImage type: ${input.imageType}\nConcept: ${input.concept}\n\nGenerate the image prompt. Remember: no duplicated people, no blurred edges, full edge-to-edge composition, anatomically correct hands, max 2-3 people.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "image_prompt",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  final_prompt: { type: "string" },
                  alt_text: { type: "string" },
                  style_notes: { type: "string" },
                  do_not_include: { type: "array", items: { type: "string" } },
                },
                required: ["final_prompt", "alt_text", "style_notes", "do_not_include"],
                additionalProperties: false,
              },
            },
          },
        });

        const promptContent = promptResponse.choices[0]?.message?.content;
        if (typeof promptContent !== "string") {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to generate image prompt" });
        }

        const imagePrompt = JSON.parse(promptContent);

        // Generate the actual image
        const { url } = await generateImage({
          prompt: imagePrompt.final_prompt,
        });

        return {
          url,
          altText: imagePrompt.alt_text,
          styleNotes: imagePrompt.style_notes,
          generatedPrompt: imagePrompt.final_prompt,
        };
      }),

    // Regenerate image from a user-editable prompt (no LLM step, direct image generation)
    regenerateImage: publicProcedure
      .input(z.object({
        prompt: z.string().min(10),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);

        const qualitySuffix = ". Photorealistic, high resolution, 16:9 landscape, natural lighting, no duplicated people, no blurred edges, full edge-to-edge composition, anatomically correct hands, no text in image.";
        const fullPrompt = input.prompt + qualitySuffix;

        const { url } = await generateImage({
          prompt: fullPrompt,
        });

        return { url };
      }),

    complianceCheck: publicProcedure
      .input(z.object({
        content: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        requireAdmin(ctx);
        const checks: { name: string; passed: boolean; message: string }[] = [];

        // Check for em dashes
        const hasEmDash = input.content.includes("\u2014") || input.content.includes("\u2013");
        checks.push({
          name: "No Em Dashes",
          passed: !hasEmDash,
          message: hasEmDash ? "Found em dashes or en dashes. Replace with periods or commas." : "No em dashes found.",
        });

        // Check for repetitive phrases
        const words = input.content.toLowerCase().replace(/<[^>]*>/g, "").split(/\s+/);
        const phrases: Record<string, number> = {};
        for (let i = 0; i < words.length - 2; i++) {
          const phrase = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
          phrases[phrase] = (phrases[phrase] || 0) + 1;
        }
        const repetitive = Object.entries(phrases).filter(([_, count]) => count > 3);
        checks.push({
          name: "Repetitive Phrasing",
          passed: repetitive.length === 0,
          message: repetitive.length > 0
            ? `Found ${repetitive.length} repeated phrases: ${repetitive.map(([p]) => `"${p}"`).join(", ")}`
            : "No excessive repetition detected.",
        });

        // Reading level check (simple heuristic: avg sentence length)
        const sentences = input.content.replace(/<[^>]*>/g, "").split(/[.!?]+/).filter(Boolean);
        const avgSentenceLength = words.length / Math.max(sentences.length, 1);
        const readingLevelOk = avgSentenceLength <= 25;
        checks.push({
          name: "Reading Level",
          passed: readingLevelOk,
          message: readingLevelOk
            ? `Average sentence length: ${avgSentenceLength.toFixed(1)} words (good).`
            : `Average sentence length: ${avgSentenceLength.toFixed(1)} words (too complex, aim for under 25).`,
        });

        // AI Detection: check for banned AI vocabulary
        const aiVocab = [
          "additionally", "furthermore", "moreover", "consequently", "nevertheless",
          "crucial", "pivotal", "vital", "groundbreaking", "delve",
          "tapestry", "interplay", "intricate", "intricacies",
          "enduring", "vibrant", "testament", "underscore",
          "showcase", "foster", "garner", "enhance",
          "serves as", "stands as", "nestled", "in the heart of",
          "renowned", "diverse array", "exemplifies",
          "fostering", "encompassing", "resonate with",
          "evolving landscape", "focal point", "indelible mark", "deeply rooted",
        ];
        const contentLower = input.content.toLowerCase().replace(/<[^>]*>/g, "");
        const foundAiVocab = aiVocab.filter(w => contentLower.includes(w));
        checks.push({
          name: "AI Vocabulary Check",
          passed: foundAiVocab.length === 0,
          message: foundAiVocab.length > 0
            ? `Found ${foundAiVocab.length} AI-typical words: ${foundAiVocab.map(w => `"${w}"`).join(", ")}. Replace with simpler alternatives.`
            : "No AI-typical vocabulary detected.",
        });

        // AI Detection: check for common AI phrases
        const aiPhrases = [
          "in today's fast-paced world",
          "in conclusion",
          "it's important to note",
          "at the end of the day",
          "in this day and age",
          "as we all know",
          "not only but also",
          "despite its",
          "commitment to",
          "it is worth noting",
          "plays a crucial role",
          "it cannot be overstated",
          "a testament to",
          "the importance of",
          "here's the thing",
          "what nobody tells you",
          "that's the whole thing",
          "the future isn't coming",
          "the best part:",
        ];
        const foundAiPhrases = aiPhrases.filter(p => contentLower.includes(p));
        checks.push({
          name: "AI Phrase Patterns",
          passed: foundAiPhrases.length === 0,
          message: foundAiPhrases.length > 0
            ? `Found ${foundAiPhrases.length} AI-typical phrases: ${foundAiPhrases.map(p => `"${p}"`).join(", ")}`
            : "No common AI phrase patterns detected.",
        });

        const hasReaderLanguage = /\b(you|your|family|team|worker|reader)\b/i.test(contentLower);
        checks.push({
          name: "Reader as Hero",
          passed: hasReaderLanguage,
          message: hasReaderLanguage
            ? "The content is framed around the reader or protected person."
            : "Name the reader, protected person, family, or team as the central decision-maker.",
        });

        const hasPracticalPlan = /<h[23][^>]*>[^<]*(plan|steps|checklist|what to do|how to)[^<]*<\/h[23]>/i.test(input.content)
          || /<(ol|ul)(\s[^>]*)?>/i.test(input.content);
        checks.push({
          name: "Practical Plan",
          passed: hasPracticalPlan,
          message: hasPracticalPlan
            ? "The content gives the reader a practical plan or checklist."
            : "Add a specific plan, checklist, or ordered next step for the reader.",
        });

        const unsafeClaimPatterns = [
          /\bautomatically (calls|contacts|dispatches|notifies) (911|police|emergency services)\b/i,
          /\bdispatch(es|ed)? police\b.{0,50}\b(immediately|instantly|automatically)\b/i,
          /\b(prevent|prevents|prevented) (falls|crashes|violence|crime|health crises|emergencies)\b/i,
          /\b(guarantee|guarantees|guaranteed)\b/i,
          /\b(universal protection|works anywhere|never misses|never fails)\b/i,
          /\b(predict|predicts|predicted)\b.{0,60}\b(stroke|heart attack|medical emergency|health crisis)\b/i,
          /\bdiagnos(es|e|ed|ing)\b/i,
          /\bsee exactly where\b.{0,40}\breal[- ]time\b/i,
        ];
        const foundUnsafeClaims = unsafeClaimPatterns.filter(pattern => pattern.test(contentLower));
        checks.push({
          name: "MySentry Claim Safety",
          passed: foundUnsafeClaims.length === 0,
          message: foundUnsafeClaims.length === 0
            ? "No configured response, prevention, prediction, diagnosis, or outcome promises detected."
            : `Found ${foundUnsafeClaims.length} unsupported claim pattern${foundUnsafeClaims.length === 1 ? "" : "s"}. Replace the promise with verified behavior and explicit conditions.`,
        });

        const mentionsMySentry = /\bmysentry\b/i.test(contentLower);
        const statesBoundaries = /\b(supplemental|subject to|eligible|configured|configuration|permissions?|connectivity|availability)\b/i.test(contentLower);
        checks.push({
          name: "MySentry Capability Boundaries",
          passed: !mentionsMySentry || statesBoundaries,
          message: !mentionsMySentry || statesBoundaries
            ? "MySentry references include conditions or supplemental-service boundaries."
            : "State relevant eligibility, device, configuration, permission, connectivity, availability, or supplemental-service limits.",
        });

        // AI Detection: check for title case headings (AI pattern)
        const headingMatches = input.content.match(/<h[23][^>]*>([^<]+)<\/h[23]>/gi) || [];
        const titleCaseHeadings = headingMatches.filter(h => {
          const text = h.replace(/<[^>]*>/g, "").trim();
          const words = text.split(/\s+/);
          if (words.length < 3) return false;
          const capitalizedWords = words.filter(w => /^[A-Z]/.test(w) && !/^(I|A|MySentry|AI|CTA|SEO|FAQ|US|UK)$/.test(w));
          return capitalizedWords.length / words.length > 0.8;
        });
        checks.push({
          name: "Heading Case Check",
          passed: titleCaseHeadings.length === 0,
          message: titleCaseHeadings.length > 0
            ? `Found ${titleCaseHeadings.length} title-case headings (AI pattern). Use sentence case instead.`
            : "Headings use sentence case (human-like).",
        });

        const allPassed = checks.every(c => c.passed);
        return { checks, allPassed };
      }),
  }),

  // ---- Public API ----
  public: router({
    list: publicProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        keyword: z.string().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional())
      .query(async ({ ctx, input }) => {
        return listPublicBlogs(input || {}, { skipManagedFallback: ctx.req.headers["x-mysentry-public-relay"] === "1" });
      }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ ctx, input }) => {
        return resolvePublicBlogBySlug(input.slug, { skipManagedFallback: ctx.req.headers["x-mysentry-public-relay"] === "1" });
      }),

    related: publicProcedure
      .input(z.object({
        categoryId: z.number(),
        excludeId: z.number(),
        tags: z.array(z.string()).nullable().optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ ctx, input }) => {
        return listPublicRelatedBlogs(input, { skipManagedFallback: ctx.req.headers["x-mysentry-public-relay"] === "1" });
      }),

    categories: publicProcedure.query(async ({ ctx }) => {
      return listPublicBlogCategories({ skipManagedFallback: ctx.req.headers["x-mysentry-public-relay"] === "1" });
    }),
  }),
});
