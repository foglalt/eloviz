import assert from "node:assert/strict";
import test from "node:test";
import { newsletterDomainRejectsMail } from "./newsletter-email-domain.ts";

const email = "reader@example.invalid";
const dnsError = (code: string) => Object.assign(new Error(code), { code });
const noRecords = async () => { throw dnsError("ENODATA"); };
const unavailable = async () => { throw dnsError("ETIMEOUT"); };
const noAddresses = { resolve4: noRecords, resolve6: noRecords };

test("mail exchange records allow confirmation without an address lookup", async () => {
  const unexpected = async () => { assert.fail("An ordinary MX needs no fallback lookup"); };
  const rejects = await newsletterDomainRejectsMail(email, {
    async resolveMx(domain) {
      assert.equal(domain, "example.invalid.");
      return [{ exchange: "mail.example.invalid", priority: 10 }];
    },
    resolve4: unexpected,
    resolve6: unexpected,
  });
  assert.equal(rejects, false);
});

test("rejects a null MX in either root-label representation and an NXDOMAIN", async () => {
  for (const exchange of ["", "."]) {
    assert.equal(await newsletterDomainRejectsMail(email, {
      ...noAddresses, resolveMx: async () => [{ exchange, priority: 0 }],
    }), true);
  }
  assert.equal(await newsletterDomainRejectsMail(email, {
    ...noAddresses, resolveMx: async () => { throw dnsError("ENOTFOUND"); },
  }), true);
});

test("falls back to both IPv4 and IPv6 when there is no MX record", async () => {
  assert.equal(await newsletterDomainRejectsMail(email, {
    ...noAddresses, resolveMx: noRecords, resolve4: async () => ["192.0.2.1"],
  }), false);
  assert.equal(await newsletterDomainRejectsMail(email, {
    ...noAddresses, resolveMx: async () => [], resolve6: async () => ["2001:db8::1"],
  }), false);
  assert.equal(await newsletterDomainRejectsMail(email, { ...noAddresses, resolveMx: noRecords }), true);
});

test("leaves temporary DNS failures to the existing confirmation flow", async () => {
  assert.equal(await newsletterDomainRejectsMail(email, { ...noAddresses, resolveMx: unavailable }), false);
  assert.equal(await newsletterDomainRejectsMail(email, {
    ...noAddresses, resolveMx: noRecords, resolve6: unavailable,
  }), false);
});
