import { updateSession } from "@/lib/supabase/proxy";

// In Next.js 16 this file is called "proxy" (older versions called it "middleware").
export async function proxy(request) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // Run on every page, but skip images and static files.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
