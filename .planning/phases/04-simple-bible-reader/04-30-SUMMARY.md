# 04-30 · E-mail-domain ellenőrzése feliratkozáskor

- A sikeres Turnstile-ellenőrzés után ellenőrizzük a domain levelezési DNS-rekordjait, mielőtt a feliratkozás a Neonhoz vagy a Resendhez fordulna. A DNS csak a domainnevet használja.
- A biztosan hibás domainhez az e-mail-mező alatt jelenik meg a visszajelzés mindkét űrlapon. A hiba a cím módosításakor eltűnik. Átmeneti DNS-hibánál a meglévő megerősítő levél igazolja a címet.
- Az aktív Resend-listára továbbra is csak megerősített cím kerülhet. A megerősítésre váró kérés az adminban függőben látható.
