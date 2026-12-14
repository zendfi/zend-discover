import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "How Zend checks apps",
  description: "What it means when an app is listed on Zend Discover, and what to do if something looks wrong.",
  alternates: { canonical: "/safety" },
};

export default function Safety() {
  return (
    <div className="shell">
      <header style={{ paddingTop: 36 }}>
        <p className="kicker">Safety</p>
        <h1 className="page-title">How Zend checks apps</h1>
        <p className="lede">Everything on Discover has been looked at by a person at Zend before it was listed.</p>
      </header>
      <div className="section prose">
        <h2>What we check</h2>
        <p>
          We make sure the app really belongs to the people who listed it, that it opens properly, and that what it says
          it does matches what it asks to do. Every app's page lists what it can do with your account, written by Zend.
        </p>
        <h2 style={{ marginTop: 28 }}>What an app can never do</h2>
        <p>
          An app can't see your balance or move your money. Anything involving money is shown by Zend itself, and you
          confirm it there. An app can't read your messages or your contacts.
        </p>
        <h2 style={{ marginTop: 28 }}>If something looks wrong</h2>
        <p>
          Open the app in Zend, tap its menu and choose Report. Enough reports pause an app until we've looked at it. You
          can also disconnect any app in Settings, under Connected apps.
        </p>
        <h2 style={{ marginTop: 28 }}>Building an app?</h2>
        <p>
          Read how listing works in the <a href={`${site.docsUrl}/ship/public-apps`}>developer docs</a>.
        </p>
      </div>
    </div>
  );
}
