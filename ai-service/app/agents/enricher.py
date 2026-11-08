import re
import socket
import ipaddress
import urllib.parse
from typing import List, Tuple, Optional
import httpx
from bs4 import BeautifulSoup

from ..schemas.enrichment import EnrichmentResponse, EnrichmentObservation
from ..config import settings

# Blocked IP subnets (RFC 1918, Loopback, Link-Local, Cloud Metadata)
BLOCKED_IP_NETWORKS = [
    ipaddress.ip_network("127.0.0.0/8"),
    ipaddress.ip_network("10.0.0.0/8"),
    ipaddress.ip_network("172.16.0.0/12"),
    ipaddress.ip_network("192.168.0.0/16"),
    ipaddress.ip_network("169.254.0.0/16"),  # Cloud metadata
    ipaddress.ip_network("::1/128"),
    ipaddress.ip_network("fc00::/7"),
    ipaddress.ip_network("fe80::/10"),
]

def validate_safe_url(url: str) -> Tuple[bool, str]:
    """Validates that a URL is well-formed and does not resolve to private/local/metadata IPs (SSRF protection)."""
    try:
        parsed = urllib.parse.urlparse(url)
        if parsed.scheme.lower() not in settings.ALLOWED_SCHEMES:
            return False, f"Invalid scheme: {parsed.scheme}. Only HTTP/HTTPS allowed."

        hostname = parsed.hostname
        if not hostname:
            return False, "Missing hostname in URL."

        # Block literal localhost
        if hostname.lower() in ["localhost", "127.0.0.1", "0.0.0.0", "metadata.google.internal"]:
            return False, f"Access to localhost/internal host '{hostname}' is forbidden."

        # Resolve DNS
        try:
            addr_info = socket.getaddrinfo(hostname, None)
        except socket.gaierror as e:
            return False, f"Could not resolve domain: {hostname}"

        for info in addr_info:
            ip_str = info[4][0]
            ip_obj = ipaddress.ip_address(ip_str)

            if ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_link_local or ip_obj.is_reserved:
                return False, f"Forbidden: Hostname resolves to private/internal IP {ip_str}"

            for net in BLOCKED_IP_NETWORKS:
                if ip_obj in net:
                    return False, f"Forbidden: Hostname resolves to restricted IP network {ip_str}"

        return True, "URL is safe"
    except Exception as e:
        return False, f"URL validation error: {str(e)}"

class WebsiteEnricher:
    EMAIL_REGEX = re.compile(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')
    PHONE_REGEX = re.compile(r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}')

    async def enrich(self, url: str, business_name: str) -> EnrichmentResponse:
        is_safe, reason = validate_safe_url(url)
        if not is_safe:
            return EnrichmentResponse(
                business_name=business_name,
                url=url,
                status_code=400,
                description=f"Enrichment aborted: {reason}",
                observations=[
                    EnrichmentObservation(
                        category="SECURITY_BLOCK",
                        title="SSRF Guardrail Triggered",
                        observation=reason,
                        evidence_url=url,
                        confidence="HIGH"
                    )
                ]
            )

        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36 (AI-Lead-Enricher)",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
        }

        try:
            async with httpx.AsyncClient(timeout=settings.REQUEST_TIMEOUT_SECONDS, follow_redirects=True, max_redirects=settings.MAX_REDIRECTS) as client:
                resp = await client.get(url, headers=headers)
                status_code = resp.status_code
                content_type = resp.headers.get("content-type", "")

                if "text/html" not in content_type and "application/xhtml" not in content_type:
                    return EnrichmentResponse(
                        business_name=business_name,
                        url=url,
                        status_code=status_code,
                        description=f"Non-HTML content returned: {content_type}",
                    )

                html_text = resp.text[:settings.MAX_BODY_BYTES]
                soup = BeautifulSoup(html_text, "html.parser")

                title = soup.title.string.strip() if soup.title and soup.title.string else None
                
                # Meta description
                meta_desc = None
                meta_tag = soup.find("meta", attrs={"name": "description"}) or soup.find("meta", attrs={"property": "og:description"})
                if meta_tag and meta_tag.get("content"):
                    meta_desc = meta_tag["content"].strip()

                # Viewport / Mobile responsiveness
                viewport_tag = soup.find("meta", attrs={"name": "viewport"})
                has_viewport = viewport_tag is not None

                # Detect Technologies
                detected_tech = self._detect_technologies(soup, html_text)

                # Extract Contacts
                emails, phones, contact_page = self._extract_contacts(soup, url)

                # Generate Observations
                observations = self._generate_observations(
                    url=url,
                    has_viewport=has_viewport,
                    detected_tech=detected_tech,
                    soup=soup,
                    emails=emails,
                    contact_page=contact_page
                )

                return EnrichmentResponse(
                    business_name=business_name,
                    url=url,
                    status_code=status_code,
                    title=title,
                    description=meta_desc,
                    detected_technologies=detected_tech,
                    mobile_responsive=has_viewport,
                    observations=observations,
                    contact_emails=emails,
                    contact_phones=phones,
                    contact_page_url=contact_page
                )
        except Exception as e:
            return EnrichmentResponse(
                business_name=business_name,
                url=url,
                status_code=500,
                description=f"Error inspecting website: {str(e)}",
                observations=[
                    EnrichmentObservation(
                        category="INSPECTION_ERROR",
                        title="Website Reachability Issue",
                        observation=f"Connection failed or timed out: {str(e)}",
                        evidence_url=url,
                        confidence="MEDIUM",
                        suggested_service="Infrastructure & Availability Modernization"
                    )
                ]
            )

    def _detect_technologies(self, soup: BeautifulSoup, html: str) -> List[str]:
        techs = []
        lower_html = html.lower()

        # CMS & Framework signatures
        if "wp-content" in lower_html or "wp-includes" in lower_html:
            techs.append("WordPress")
        if "cdn.shopify.com" in lower_html:
            techs.append("Shopify")
        if "wix.com" in lower_html:
            techs.append("Wix")
        if "squarespace" in lower_html:
            techs.append("Squarespace")
        if "_next/" in lower_html or "__next" in lower_html:
            techs.append("Next.js")
        if "react" in lower_html or "reactroot" in lower_html:
            techs.append("React")
        if "ng-version" in lower_html:
            techs.append("Angular")
        if "data-v-" in lower_html or "vue" in lower_html:
            techs.append("Vue.js")
        if "tailwind" in lower_html:
            techs.append("Tailwind CSS")
        if "bootstrap" in lower_html:
            techs.append("Bootstrap")
        if "jquery" in lower_html:
            techs.append("jQuery")

        return list(dict.fromkeys(techs))

    def _extract_contacts(self, soup: BeautifulSoup, base_url: str) -> Tuple[List[str], List[str], Optional[str]]:
        text = soup.get_text()
        emails = list(set(self.EMAIL_REGEX.findall(text)))
        phones = list(set(self.PHONE_REGEX.findall(text)))

        # Also search mailto: links
        for a in soup.find_all('a', href=True):
            href = a['href'].strip()
            if href.startswith("mailto:"):
                email = href.replace("mailto:", "").split("?")[0].strip()
                if email and email not in emails:
                    emails.append(email)

        # Contact page url
        contact_page = None
        for a in soup.find_all('a', href=True):
            href = a['href'].lower()
            if any(term in href for term in ["contact", "about", "get-in-touch", "reach-us"]):
                contact_page = urllib.parse.urljoin(base_url, a['href'])
                break

        # Filter out common false-positive image extensions in email regex
        valid_emails = [e for e in emails if not any(e.endswith(ext) for ext in [".png", ".jpg", ".jpeg", ".svg", ".webp"])]

        return valid_emails[:5], phones[:5], contact_page

    def _generate_observations(
        self,
        url: str,
        has_viewport: bool,
        detected_tech: List[str],
        soup: BeautifulSoup,
        emails: List[str],
        contact_page: Optional[str]
    ) -> List[EnrichmentObservation]:
        obs = []

        # 1. Responsiveness Check
        if not has_viewport:
            obs.append(EnrichmentObservation(
                category="RESPONSIVENESS",
                title="Missing Mobile Viewport Meta Tag",
                observation="The website lacks standard responsive viewport tags, which typically leads to horizontal overflow or zooming issues on mobile devices.",
                evidence_url=url,
                confidence="HIGH",
                suggested_service="Full-stack web development"
            ))
        else:
            obs.append(EnrichmentObservation(
                category="RESPONSIVENESS",
                title="Standard Mobile Viewport Configured",
                observation="Mobile viewport meta tags are present.",
                evidence_url=url,
                confidence="HIGH"
            ))

        # 2. Technology & Modernization Opportunities
        if "WordPress" in detected_tech or "Wix" in detected_tech or "Squarespace" in detected_tech:
            obs.append(EnrichmentObservation(
                category="TECH_STACK",
                title="Generic Template CMS Detected",
                observation=f"Website runs on {', '.join([t for t in detected_tech if t in ['WordPress', 'Wix', 'Squarespace']])}. Template-based sites often face scalability, speed, and custom workflow limitations.",
                evidence_url=url,
                confidence="HIGH",
                suggested_service="SaaS product development"
            ))
        elif "jQuery" in detected_tech and not any(t in detected_tech for t in ["React", "Next.js", "Angular", "Vue.js"]):
            obs.append(EnrichmentObservation(
                category="TECH_STACK",
                title="Legacy Frontend Architecture",
                observation="Website relies on legacy jQuery scripts without a modern reactive frontend framework, indicating opportunities for full-stack application modernization.",
                evidence_url=url,
                confidence="MEDIUM",
                suggested_service="Full-stack web development"
            ))

        # 3. Contact & Ingestion Channels
        if not emails and not contact_page:
            obs.append(EnrichmentObservation(
                category="CONTACT",
                title="No Direct Contact Channels Found",
                observation="No public email address or dedicated contact page was discovered on the homepage.",
                evidence_url=url,
                confidence="MEDIUM"
            ))
        elif contact_page and not emails:
            obs.append(EnrichmentObservation(
                category="CONTACT",
                title="Contact Page Available Without Public Email",
                observation=f"Dedicated contact page found at {contact_page}, suitable for inquiry submission.",
                evidence_url=contact_page,
                confidence="HIGH"
            ))

        # 4. Form & Workflow Ingestion
        forms = soup.find_all("form")
        if not forms:
            obs.append(EnrichmentObservation(
                category="OPPORTUNITY",
                title="Missing Interactive Client Intake Form",
                observation="The homepage does not provide interactive inquiry forms or self-service booking, suggesting reliance on manual communication.",
                evidence_url=url,
                confidence="MEDIUM",
                suggested_service="Business automation"
            ))

        return obs

