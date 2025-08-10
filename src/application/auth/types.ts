export type JwtPayload = {
  id: string;
  sub: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
};
export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
}
