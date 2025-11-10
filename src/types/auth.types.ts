import { Request } from 'express';

export type JwtPayload = {
  sub: string; // user ID
  email: string;
  role?: string;
};

export type RequestWithUser = Request & {
  user: JwtPayload;
};
