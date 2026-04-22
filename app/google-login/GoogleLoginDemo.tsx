"use client"
import { getSupabaseBrowserClient } from "@/lib/browser-client";
import { User } from "@supabase/supabase-js";
import React, { useEffect, useState } from "react";
import { AuthDemoPage} from "../components/AuthDemoPage";
import { Session } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

type EmailPasswordDemoProps = {
    user: User | null;
};

type Mode = "signup" | "signin"

export default function EmailPasswordDemo({ user }: EmailPasswordDemoProps) {
    const supabase = getSupabaseBrowserClient();
    const [currentUser, setCurrentUser] = useState <User | null> (user)
    const router = useRouter();

    async function handleSignOut() {
        await supabase.auth.signOut();
        setCurrentUser(null);
    }

    async function handleGoogleSignIn() {
        await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo:`${window.location.origin}/location`,
                skipBrowserRedirect: false
            },
        });
    }

    return (
        <AuthDemoPage
      title="Kuholifier">
      {!currentUser && (
        <>
        <button
        type="button"
        onClick={handleGoogleSignIn}
        className="btn btn-warning btn-lg">
            Continue with Google
            </button>
        </>
      )}
    </AuthDemoPage>
    );
}