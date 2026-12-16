import type { Metadata } from "next";
import { State } from "@/components/State";

export const metadata: Metadata = { title: "Sign-in didn't finish", robots: { index: false, follow: false } };

export default function SignInFailed() {
  return (
    <State title="That sign-in didn't finish">
      The link may have expired, or it was opened in a different browser than the one you started in. Start again from
      this browser.
    </State>
  );
}
