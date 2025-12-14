export interface JwtPayload {
  sub: string; // or number, depending on your user id
  email: string;
  role: string; // or enum if you use one
}
