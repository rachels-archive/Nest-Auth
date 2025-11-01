export type JwtPayload = {
  sub: string; // user ID
  email: string;
  role?: string;
};
