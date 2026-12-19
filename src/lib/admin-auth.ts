import { createClient, createServiceClient } from "@/lib/supabase/server";
import { AdminUser } from "@/types/database";

export async function requireAdmin(): Promise<AdminUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const service = createServiceClient();
  const { data: admin } = await service
    .from("admins")
    .select("*")
    .eq("user_id", user.id)
    .single();

  return (admin as AdminUser) ?? null;
}

export async function logAudit(
  adminId: string | null,
  action: string,
  entityType: string,
  entityId?: string | null,
  details?: Record<string, unknown>
) {
  try {
    const service = createServiceClient();
    await service.from("audit_logs").insert({
      admin_id: adminId,
      action,
      entity_type: entityType,
      entity_id: entityId ?? null,
      details: details ?? null,
    });
  } catch {
    // Audit logging should not crash primary admin action
  }
}
