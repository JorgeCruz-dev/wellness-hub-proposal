import { z } from 'zod';
import { Locale } from './common';

export const Role = z.enum(['user', 'admin']);
export type Role = z.infer<typeof Role>;

export const Profile = z.object({
  id: z.string(),
  displayName: z.string(),
  jobTitle: z.string(),
  department: z.string(),
  role: Role,
  locale: Locale,
  avatarInitials: z.string().max(3),
});
export type Profile = z.infer<typeof Profile>;

/**
 * Corporate single sign-on (SAML 2.0).
 * The identity provider (the company's Windows / Active Directory sign-in) sends a signed assertion to the BFF.
 * The BFF maps its attributes to a Profile and a role, then opens a session (an HTTP-only cookie).
 * The front end never sees passwords or the raw assertion.
 */
export const SamlAttributes = z.object({
  nameId: z.string(),
  email: z.string(),
  displayName: z.string(),
  department: z.string(),
  jobTitle: z.string(),
  /** Directory groups; the BFF maps them to an app role. */
  groups: z.array(z.string()),
});
export type SamlAttributes = z.infer<typeof SamlAttributes>;

/** A fictional directory account offered by the demo identity provider. Mock mode only. */
export const DemoIdpAccount = z.object({
  id: z.string(),
  role: Role,
  attributes: SamlAttributes,
});
export type DemoIdpAccount = z.infer<typeof DemoIdpAccount>;

/** Body of the mocked assertion consumer service: which demo account signed in. */
export const DemoAcsRequest = z.object({ accountId: z.string() });
export type DemoAcsRequest = z.infer<typeof DemoAcsRequest>;

/** What the app keeps after sign-in. With the real BFF this is derived from GET /api/me on the session cookie. */
export const AuthSession = z.object({
  profile: Profile,
  provider: z.literal('saml'),
  signedInAt: z.string(),
});
export type AuthSession = z.infer<typeof AuthSession>;

/** Directory group to role mapping, mirrored by the BFF. */
export const ROLE_GROUPS: Record<Role, string> = {
  user: 'WBH-Employees',
  admin: 'WBH-ContentAdmins',
};
