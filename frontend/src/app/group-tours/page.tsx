import { redirect } from "next/navigation";

// All group tours live on the Shared tours page.
export default function GroupToursIndex() {
  redirect("/shared-tours");
}
