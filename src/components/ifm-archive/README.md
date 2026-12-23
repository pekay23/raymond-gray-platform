# Historical IFM marketing website

Accessible at `/ifm-archive` and `/ifm-archive/services`. The old public
homepage and services catalogue are retained in source at their own Next.js
route group, with copied original presentation components, header/menu/footer,
and scoped original editorial CSS. Original images/fonts and shared brand utility
tokens are reused from the platform instead of duplicating assets. Existing
`/services/ifm` and Technical Services `/services/engineering` remain unchanged.

Source baseline: 09285b0531c12fd961eb82b7af06d166d2172cb9.
The archive is explicitly noindex. It omits the old database-backed live updates
feed to keep the historical marketing page independent of customer/portal data;
the original updates component remains in the main source tree and separate
source recovery archive. Archive Home and All Services links remain in the
archive. Other existing links still target the current service and contact pages.

The secondary footer link on the new homepage provides easy access. The archived
footer provides an explicit return link to the current Raymond Gray main site.
Future IFM subdomain deployment can route the separate hostname to this archive
entry after independent Cloudflare provisioning/verification; no DNS is assumed.
