import { redirect } from "next/navigation";

export const metadata = {
  // no-op; redirect handles it
};

export default function JournalPage() {
  redirect("/");
}
