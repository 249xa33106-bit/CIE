import { z } from "zod";

export const voterRegistrationSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name is too long"),
  college_name: z
    .string()
    .trim()
    .min(2, "College / Institution name is required")
    .max(160, "College name is too long"),
  academic_year: z
    .string()
    .trim()
    .min(1, "Academic year is required"),
  role: z.enum(["Student", "Faculty", "Other"], {
    required_error: "Please select your role",
  }),
  department: z
    .string()
    .trim()
    .max(100, "Department name is too long")
    .optional()
    .or(z.literal("")),
  privacy_consent: z.literal(true, {
    errorMap: () => ({
      message: "You must agree to the privacy notice to register and vote.",
    }),
  }),
});

export const voteSubmissionSchema = z.object({
  project_id: z.string().uuid("Invalid project ID"),
});

export const projectSchema = z.object({
  project_code: z.string().trim().max(24).optional().or(z.literal("")),
  project_name: z.string().trim().min(2, "Project title is required").max(160),
  team_name: z.string().trim().min(2, "Team name is required").max(120),
  college_name: z.string().trim().min(2, "College name is required").max(160),
  department: z.string().trim().min(1, "Department is required").max(100),
  category: z.string().trim().min(1, "Category is required").max(80),
  short_description: z.string().trim().min(10, "Short description is required").max(400),
  problem_statement: z.string().trim().min(10, "Problem statement is required").max(2000),
  proposed_solution: z.string().trim().min(10, "Proposed solution is required").max(2000),
  image_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  demo_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  website_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  approval_status: z.enum(["pending", "approved", "rejected"]).default("approved"),
  is_active: z.boolean().default(true),
});

export const eventStatusUpdateSchema = z.object({
  voting_status: z.enum([
    "NOT_STARTED",
    "VOTING_OPEN",
    "VOTING_PAUSED",
    "VOTING_CLOSED",
    "RESULTS_PUBLISHED",
  ]),
});
