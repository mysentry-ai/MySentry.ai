import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createContactSubmission,
  createPartnerApplication,
  createDemoRequest,
  createNewsletterSubscription,
  createTrialSignup,
  unsubscribeNewsletter,
} from "./db";
import { notifyOwner } from "./_core/notification";
import { blogRouter } from "./routers/blogRouter";
import { aiRouter } from "./routers/aiRouter";
import { downloadActivityRouter } from "./routers/downloadActivityRouter";
import {
  isDatabaseUnavailableError,
  submitSmsConsentToManagedBackend,
} from "./smsConsentFallback";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  blog: blogRouter,
  ai: aiRouter,
  downloadActivity: downloadActivityRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Contact form submissions
  contact: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().min(1, "Name is required"),
          email: z.string().email("Invalid email address"),
          phone: z.string().optional(),
          subject: z.string().optional(),
          message: z.string().min(1, "Message is required"),
          source: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const result = await createContactSubmission(input);

        // Notify owner of new contact submission
        await notifyOwner({
          title: "New Contact Form Submission",
          content: `Name: ${input.name}\nEmail: ${input.email}\nSubject: ${input.subject || "N/A"}\nMessage: ${input.message.substring(0, 200)}...`,
        });

        return { success: true, id: result.id };
      }),
  }),

  // SMS communication preferences are retained with the existing public contact-request records.
  smsConsent: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().trim().min(2, "Name is required").max(255),
          email: z.string().trim().email("Invalid email address").max(320),
          phone: z
            .string()
            .trim()
            .min(7, "Mobile phone number is required")
            .max(50),
          smsConsent: z.boolean(),
          privacyAcknowledged: z.boolean(),
          source: z.enum(["sms-consent-page", "privacy-policy"]),
          viaManagedFallback: z.boolean().optional().default(false),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const result = await createContactSubmission({
            name: input.name,
            email: input.email,
            phone: input.phone,
            subject: "SMS Communication Preferences",
            source: input.source,
            message: [
              `SMS Communication Consent: ${input.smsConsent ? "confirmed" : "not selected"}`,
              `Privacy Policy acknowledgment: ${input.privacyAcknowledged ? "confirmed" : "not selected"}`,
              "Consent disclosure:",
              "By clicking here you consent to receive customer care-related or one-on-one communication messages from MySentry. Message frequency may vary. Standard Message and Data Rates may apply. Reply STOP to opt out. Reply Help for help.",
            ].join("\n"),
          });

          await notifyOwner({
            title: "New SMS Communication Preference",
            content: `Name: ${input.name}\nEmail: ${input.email}\nPhone: ${input.phone}\nSource: ${input.source}\nPrivacy Policy acknowledgment: ${input.privacyAcknowledged ? "confirmed" : "not selected"}\nSMS consent: ${input.smsConsent ? "confirmed" : "not selected"}`,
          });

          return {
            success: true,
            id: result.id,
            smsConsent: input.smsConsent,
          };
        } catch (error) {
          if (input.viaManagedFallback || !isDatabaseUnavailableError(error)) {
            throw error;
          }

          return submitSmsConsentToManagedBackend(input);
        }
      }),
  }),

  // Partner application submissions
  partner: router({
    submit: publicProcedure
      .input(
        z.object({
          // Step 1: Business Information
          companyName: z.string().min(1, "Company name is required"),
          contactName: z.string().min(1, "Contact name is required"),
          email: z.string().email("Invalid email address"),
          phone: z.string().min(1, "Phone is required"),
          website: z.string().optional(),
          // Step 2: Partnership Details
          partnerType: z.string().min(1, "Partner type is required"),
          industry: z.string().optional(),
          companySize: z.string().optional(),
          currentSolutions: z.string().optional(),
          // Step 3: Additional Information
          targetMarket: z.string().optional(),
          expectedVolume: z.string().optional(),
          additionalInfo: z.string().optional(),
          howHeard: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const result = await createPartnerApplication(input);

        // Notify owner of new partner application
        await notifyOwner({
          title: "New Partner Application",
          content: `Company: ${input.companyName}\nContact: ${input.contactName}\nEmail: ${input.email}\nPartner Type: ${input.partnerType}`,
        });

        return { success: true, id: result.id };
      }),
  }),

  // Demo request submissions
  demo: router({
    request: publicProcedure
      .input(
        z.object({
          name: z.string().min(1, "Name is required"),
          email: z.string().email("Invalid email address"),
          phone: z.string().optional(),
          company: z.string().optional(),
          jobTitle: z.string().optional(),
          companySize: z.string().optional(),
          industry: z.string().optional(),
          useCase: z.string().optional(),
          message: z.string().optional(),
          preferredDate: z.string().optional(),
          preferredTime: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const result = await createDemoRequest(input);

        // Notify owner of new demo request
        await notifyOwner({
          title: "New Demo Request",
          content: `Name: ${input.name}\nEmail: ${input.email}\nCompany: ${input.company || "N/A"}\nUse Case: ${input.useCase || "N/A"}`,
        });

        return { success: true, id: result.id };
      }),
  }),

  // Newsletter subscriptions
  newsletter: router({
    subscribe: publicProcedure
      .input(
        z.object({
          email: z.string().trim().email("Invalid email address").max(320),
          name: z.string().trim().max(255).optional(),
          source: z.string().trim().max(100).optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Save-only mode. notifyOwner is not subscriber delivery and is not called here.
        // No email provider or credentials are configured; nothing is sent.
        const { TRPCError } = await import("@trpc/server");
        let result: Awaited<ReturnType<typeof createNewsletterSubscription>>;
        try {
          result = await createNewsletterSubscription(input);
          // Never accept a fabricated success or an unavailable-DB sentinel id.
          if (!Number.isSafeInteger(result.id) || result.id <= 0) {
            throw new Error("Newsletter address was not saved");
          }
        } catch {
          throw new TRPCError({
            code: "SERVICE_UNAVAILABLE",
            message: "We could not save your email address. Please try again later. No email has been sent.",
          });
        }

        return {
          success: true,
          saved: true,
          mode: "save-only" as const,
          emailSent: false,
          deliveryActive: false,
          message: "Your email address has been saved. No email has been sent.",
          id: result.id,
          alreadySubscribed: result.alreadySubscribed || false,
          reactivated: result.reactivated || false,
        };
      }),

    unsubscribe: publicProcedure
      .input(
        z.object({
          email: z.string().email("Invalid email address"),
        })
      )
      .mutation(async ({ input }) => {
        await unsubscribeNewsletter(input.email);
        return { success: true };
      }),
  }),

  // Trial signups
  trial: router({
    signup: publicProcedure
      .input(
        z.object({
          email: z.string().email("Invalid email address"),
          name: z.string().optional(),
          phone: z.string().optional(),
          planType: z.string().optional(),
          source: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const result = await createTrialSignup(input);

        // Notify owner of new trial signup
        await notifyOwner({
          title: "New Trial Signup",
          content: `Email: ${input.email}\nName: ${input.name || "N/A"}\nPlan: ${input.planType || "N/A"}\nSource: ${input.source || "N/A"}`,
        });

        return { success: true, id: result.id };
      }),
  }),
});

export type AppRouter = typeof appRouter;
