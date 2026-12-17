import { Resolver } from "node:dns/promises";

const resolver = new Resolver({ timeout: 1_250, tries: 1 });
type MailDns = {
  resolveMx: Resolver["resolveMx"];
  resolve4(hostname: string): Promise<string[]>;
  resolve6(hostname: string): Promise<string[]>;
};

function dnsErrorCode(error: unknown) {
  return (error as NodeJS.ErrnoException | undefined)?.code;
}

// DNS can rule out a domain. Only the confirmation email verifies the mailbox.
export async function newsletterDomainRejectsMail(email: string, dns: MailDns = resolver): Promise<boolean> {
  const domain = `${email.slice(email.lastIndexOf("@") + 1)}.`;
  try {
    const records = await dns.resolveMx(domain);
    if (records.length) {
      // c-ares can return the root label as an empty string.
      return records.every(({ exchange }) => exchange === "" || exchange === ".");
    }
  } catch (error) {
    if (dnsErrorCode(error) === "ENOTFOUND") return true;
    if (dnsErrorCode(error) !== "ENODATA") return false;
  }

  // SMTP permits an implicit MX if the domain has no explicit MX records.
  const addresses = await Promise.allSettled([dns.resolve4(domain), dns.resolve6(domain)]);
  return addresses.every((answer) => {
    if (answer.status === "fulfilled") return answer.value.length === 0;
    return ["ENODATA", "ENOTFOUND"].includes(dnsErrorCode(answer.reason) ?? "");
  });
}
