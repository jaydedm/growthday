"use client";
import { signOut } from "aws-amplify/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import navigate from "../actions/navigate";

export default function SignOut() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        await signOut({ global: true });
        console.log("user signed out.");
        navigate("/sign-in");
      } catch (error) {
        console.log("error signing out: ", error);
      }
    })();
  }, [router]);
}
