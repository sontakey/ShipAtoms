"use client";
import {
  ClerkProvider,
  SignIn,
  SignUp,
  useClerk,
  useSession,
  UserButton,
  SignOutButton,
} from "@clerk/nextjs";
import { useEffect, type ReactNode } from "react";
import { track } from "@/lib/analytics";
function SessionEvents() {
  const { session } = useSession(),
    clerk = useClerk();
  useEffect(() => {
    if (session === null) document.cookie = "sa_member=; Max-Age=0; Path=/";
    if (!session?.user.createdAt) return;
    const strategy = clerk.client.lastAuthenticationStrategy;
    const method =
      strategy === "oauth_google"
        ? "google"
        : strategy === "oauth_github"
          ? "github"
          : strategy === "email_code"
            ? "email_code"
            : null;
    if (!method) return;
    const event =
      Math.abs(session.createdAt.getTime() - session.user.createdAt.getTime()) <
      5000
        ? "sign_up"
        : "login";
    const key = "sa_auth_" + event + "_" + session.createdAt.getTime();
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        track(event, { method });
      }
    } catch {}
  }, [session, clerk]);
  return null;
}
export function MemberAuth({
  children,
  signup,
}: {
  children?: ReactNode;
  signup?: boolean;
}) {
  return (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/account"
      signUpFallbackRedirectUrl="/account"
      afterSignOutUrl="/"
      appearance={{
        variables: {
          colorPrimary: "#176448",
          colorBackground: "#f8faf8",
          colorForeground: "#182c23",
          borderRadius: "5px",
          fontFamily: "inherit",
        },
        elements: {
          card: { boxShadow: "none", border: "1px solid #cad9ce" },
          rootBox: { maxWidth: "100%" },
        },
      }}
    >
      <SessionEvents />
      {children ? (
        <>
          <div className="memberIdentity">
            <UserButton />
            <SignOutButton>
              <button
                onClick={() => {
                  document.cookie = "sa_member=; Max-Age=0; Path=/";
                }}
              >
                Sign out
              </button>
            </SignOutButton>
          </div>
          {children}
        </>
      ) : signup ? (
        <SignUp routing="path" path="/sign-up" />
      ) : (
        <SignIn routing="path" path="/sign-in" />
      )}
    </ClerkProvider>
  );
}
