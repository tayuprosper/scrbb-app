// Everything you'll want to change lives in this file.

export const DOWNLOAD = {
  // Direct link to the APK file (GitHub Releases, Supabase Storage, etc.)
  apkUrl: "https://github.com/tayuprosper/scrbb-app/releases/download/v1.0.0/app-release.apk",
  version: "1.0.0",
  size: "48 MB", // update with each release: many people pay for data
  // Fill these in when the app is on the stores. Until then the badges show "Coming soon".
  playStoreUrl: null as string | null,
  appStoreUrl: null as string | null,
};

// Shown in the footer when filled in
export const CONTACT = {
  email: null as string | null, // e.g. "hello@yourdomain.com"
  whatsapp: "https://wa.me/237681479141"
};
