// src/types/auth.ts
//TODO: unused currently

export interface AuthPayload {
    id: string
    username: string
  }
  
  export interface AuthedRequest extends Request {
    user?: AuthPayload
  }