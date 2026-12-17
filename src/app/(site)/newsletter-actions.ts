"use server";

import { parseNewsletterSignup } from "@/lib/newsletter-core";
import { headers } from "next/headers";
import { confirmNewsletterSubscription, requestNewsletterConfirmation } from "@/lib/newsletter";
import { CONFIRMATION_MESSAGE } from "@/lib/newsletter-delivery-core";
import { redirect } from "next/navigation";
import { verifyNewsletterSignupHuman } from "@/lib/newsletter-human";
import { newsletterDomainRejectsMail } from "@/lib/newsletter-email-domain";

export type NewsletterActionState = {
  status: "idle" | "error" | "success";
  message: string;
  emailErrorFor?: string;
};

export async function subscribeToNewsletterAction(
  _previousState: NewsletterActionState,
  formData: FormData,
): Promise<NewsletterActionState> {
  const email = formData.get("email");
  const parsed = parseNewsletterSignup({
    email,
    consent: formData.get("consent"),
    website: formData.get("website"),
  });

  if (!parsed.success) {
    if (parsed.reason === "bot") {
      return { status: "success", message: CONFIRMATION_MESSAGE };
    }
    return {
      status: "error",
      message: parsed.message,
      emailErrorFor: parsed.reason === "invalid" && typeof email === "string" ? email : undefined,
    };
  }

  try {
    const human = await verifyNewsletterSignupHuman(formData.get("cf-turnstile-response"));
    if (!human.success) return { status: "error", message: human.message };
    if (await newsletterDomainRejectsMail(parsed.email)) {
      return { status: "error", message: "Az e-mail-cím domainje nem fogad levelet. Ellenőrizd a @ utáni részt.", emailErrorFor: String(email) };
    }
    const requestHeaders = await headers();
    await requestNewsletterConfirmation(parsed.email, requestHeaders.get("x-vercel-forwarded-for") ?? requestHeaders.get("x-real-ip") ?? "local");
    return {
      status: "success",
      message: CONFIRMATION_MESSAGE,
    };
  } catch (error) {
    console.error("Newsletter signup failed.", error instanceof Error ? error.message : "Unknown error");
    return {
      status: "error",
      message: "A feliratkozást most nem tudtuk rögzíteni. Kérjük, próbáld meg később.",
    };
  }
}

export async function confirmNewsletterAction(formData: FormData) {
  const token = formData.get("token");
  let result = "expired";
  try {
    if (typeof token === "string" && await confirmNewsletterSubscription(token)) result = "confirmed";
  } catch {
    result = "error";
  }
  redirect(`/feliratkozas?result=${result}`);
}
