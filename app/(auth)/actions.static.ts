// Static-export stub for app/(auth)/actions.ts.
// `next export` builds must not reference "use server" modules.
// In demo mode these are never called — forms use the local auth engine.
export type AuthState = { error?: string; message?: string };

function unavailable(): never {
  throw new Error("Server actions are unavailable in this static build");
}

export async function signup(): Promise<AuthState> {
  return unavailable();
}
export async function login(): Promise<AuthState> {
  return unavailable();
}
export async function loginWithGoogle(): Promise<void> {
  return unavailable();
}
export async function forgotPassword(): Promise<AuthState> {
  return unavailable();
}
export async function signout(): Promise<void> {
  return unavailable();
}
