import jwt from "jsonwebtoken";
const secret = process.env.JWT_SECRET || "devsupersecret";
export type JWTPayload = { id:number; email:string; role:string };
export function sign(payload: JWTPayload) {
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}
export function verifyToken(token:string): JWTPayload {
  return jwt.verify(token, secret) as JWTPayload;
}
