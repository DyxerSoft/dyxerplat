import { z } from "zod";

export const leadStatusSchema = z.enum(["NEW", "IN_CONTACT", "CLOSED_WON", "CLOSED_LOST"]);

export const createPublicLeadSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres."),
    subject: z.string().trim().max(200).optional().default(""),
    companyName: z.string().trim().min(1, "La empresa es requerida."),
    position: z.string().optional().nullable(),
    email: z.string().trim().email("El correo no es valido."),
    phone: z.string().trim().min(1, "El telefono es requerido."),
    serviceInterest: z.string().min(1, "El servicio es requerido."),
    message: z.string().trim().max(5000).optional().default(""),
    attribution: z.object({
      utm_source: z.string().min(1).max(160).optional(),
      utm_medium: z.string().min(1).max(160).optional(),
      utm_campaign: z.string().min(1).max(160).optional(),
      utm_term: z.string().min(1).max(160).optional(),
      utm_content: z.string().min(1).max(160).optional(),
      utm_id: z.string().min(1).max(160).optional(),
      utm_source_platform: z.string().min(1).max(160).optional(),
      utm_creative_format: z.string().min(1).max(160).optional(),
      utm_marketing_tactic: z.string().min(1).max(160).optional(),
      oppref: z.string().min(1).max(512).optional()
    }).strict().optional()
  })
});

export const listLeadsSchema = z.object({
  query: z.object({
    q: z.string().optional(),
    status: leadStatusSchema.optional(),
    page: z.coerce.number().int().positive().default(1),
    pageSize: z.coerce.number().int().positive().max(100).default(10)
  })
});

export const leadParamsSchema = z.object({
  params: z.object({
    leadId: z.string().uuid("El identificador del lead no es valido.")
  })
});

export const updateLeadSchema = leadParamsSchema.extend({
  body: z.object({
    status: leadStatusSchema.optional(),
    notes: z.string().optional().nullable(),
    fullName: z.string().min(2).optional(),
    subject: z.string().trim().max(200).optional(),
    companyName: z.string().min(1).optional(),
    position: z.string().optional().nullable(),
    email: z.string().email().optional(),
    phone: z.string().min(1).optional(),
    serviceInterest: z.string().min(1).optional(),
    message: z.string().trim().max(5000).optional()
  })
});

export type CreatePublicLeadInput = z.infer<typeof createPublicLeadSchema>["body"];
export type ListLeadsInput = z.infer<typeof listLeadsSchema>["query"];
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>["body"];
