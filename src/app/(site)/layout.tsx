import { PublicAnalytics } from "@/components/public-analytics";
import { FirstVisitNotice } from "@/components/first-visit-notice";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isDatabaseAnalyticsEnabled } from "@/lib/analytics";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <>{isDatabaseAnalyticsEnabled() && <PublicAnalytics />}<FirstVisitNotice /><a className="skip-link" href="#tartalom">Ugrás a tartalomhoz</a><SiteHeader /><main className="site-main" id="tartalom">{children}</main><SiteFooter /></>;
}
