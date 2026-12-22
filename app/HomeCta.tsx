"use client";

import { useEffect, useState } from "react";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

/**
 * The only interactive part of the landing page: it checks whether the visitor
 * is already signed in and shows the right call-to-action. Split out as a small
 * client component so the rest of the landing page can stay a server component —
 * its marketing copy, FAQ, and structured data render straight into the HTML,
 * which is what search and answer engines read.
 */
export default function HomeCta() {
  // null = still checking, true/false = known sign-in state.
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSignedIn(!!data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={2}
      sx={{ pt: 1, width: "100%", justifyContent: "center" }}
    >
      {signedIn ? (
        // Already signed in — don't ask again; just let them back in.
        <Button
          variant="contained"
          color="primary"
          size="large"
          component={Link}
          href="/home"
        >
          Continue
        </Button>
      ) : (
        <>
          <Button
            variant="contained"
            color="primary"
            size="large"
            component={Link}
            href="/login"
          >
            Get started
          </Button>
          <Button
            variant="outlined"
            color="primary"
            size="large"
            component={Link}
            href="/login"
          >
            I already have an account
          </Button>
        </>
      )}
    </Stack>
  );
}
