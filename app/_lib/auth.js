import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

const authConfig = {
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    authorized({ auth, request }) {
      return !!auth?.user;
    },
    async signIn({ user }) {
      if (!user.email) return false;

      try {
        // Load database code only when OAuth sign-in runs. This keeps the
        // NextAuth route importable during builds without database env vars.
        const { createGuest, getGuest } = await import("./data-service");
        const existingGuest = await getGuest(user.email);
        if (!existingGuest) {
          await createGuest({
            email: user.email,
            fullName: user.name ?? user.email,
          });
        }
      } catch (error) {
        // Guest provisioning is retried on the profile page. A temporary
        // database issue should not reject an otherwise valid Google login.
        console.error("Could not provision guest during sign-in:", error);
      }

      return true;
    },
    async session({ session }) {
      if (!session.user?.email) return session;

      const { getGuest } = await import("./data-service");
      const guest = await getGuest(session.user.email);
      // The guest row may not be available yet during an OAuth session refresh.
      session.user.guestId = guest?.id ?? null;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};

export const {
  auth,
  signIn,
  signOut,
  handlers: { GET, POST },
} = NextAuth(authConfig);
