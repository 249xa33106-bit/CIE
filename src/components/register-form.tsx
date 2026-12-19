"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ACADEMIC_YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "PG / Masters",
  "PhD / Research Scholar",
  "Not Applicable (Faculty / Visitor)",
];

const ROLES = ["Student", "Faculty", "Other"] as const;

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number]>("Student");
  const [department, setDepartment] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          college_name: collegeName,
          academic_year: academicYear,
          role,
          department,
          privacy_consent: privacyConsent,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed. Please check your details.");
        setLoading(false);
        return;
      }

      // Browser-based repeat-submission helper flag
      if (typeof window !== "undefined") {
        localStorage.setItem("ignite2027_registered", "true");
      }

      router.push("/projects");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="full_name" className="block text-sm font-medium text-navy">
          Full Name <span className="text-red-600">*</span>
        </label>
        <Input
          id="full_name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="e.g., Ananya Sharma"
          className="mt-1.5"
        />
      </div>

      <div>
        <label htmlFor="college_name" className="block text-sm font-medium text-navy">
          College / Institution Name <span className="text-red-600">*</span>
        </label>
        <Input
          id="college_name"
          required
          value={collegeName}
          onChange={(e) => setCollegeName(e.target.value)}
          placeholder="e.g., G. Pulla Reddy Engineering College"
          className="mt-1.5"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-navy">
            Role <span className="text-red-600">*</span>
          </label>
          <select
            id="role"
            required
            value={role}
            onChange={(e) => setRole(e.target.value as (typeof ROLES)[number])}
            className="mt-1.5 flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="academic_year" className="block text-sm font-medium text-navy">
            Academic Year <span className="text-red-600">*</span>
          </label>
          <select
            id="academic_year"
            required
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="mt-1.5 flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
          >
            <option value="">Select academic year</option>
            {ACADEMIC_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="department" className="block text-sm font-medium text-navy">
          Department <span className="text-xs font-normal text-slate-500">(Optional)</span>
        </label>
        <Input
          id="department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          placeholder="e.g., CSE, ECE, Mechanical"
          className="mt-1.5"
        />
      </div>

      <div className="rounded-lg border border-slate-200 bg-softgrey p-4">
        <div className="flex items-start gap-3">
          <input
            id="privacy_consent"
            type="checkbox"
            checked={privacyConsent}
            onChange={(e) => setPrivacyConsent(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-royal focus:ring-royal"
          />
          <label htmlFor="privacy_consent" className="text-xs leading-relaxed text-slate-700">
            I consent to the collection of my name, institution, academic year,
            and role solely for IGNITE 2027 People&apos;s Choice Award voting. My
            personal details will remain private and will not be shared publicly
            or with project teams.{" "}
            <Link href="/privacy" className="font-medium text-royal underline">
              Read Privacy Policy
            </Link>
            .
          </label>
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Registering...
          </>
        ) : (
          <>
            <ShieldCheck className="h-4 w-4" />
            Continue to Project Gallery
          </>
        )}
      </Button>
    </form>
  );
}
