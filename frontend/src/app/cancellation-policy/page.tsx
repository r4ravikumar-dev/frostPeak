import { permanentRedirect } from "next/navigation";

// The cancellation policy lives at its Webflow URL, /privacy-policy-frost-peak.
export default function CancellationPolicyShortLink() {
  permanentRedirect("/privacy-policy-frost-peak");
}
