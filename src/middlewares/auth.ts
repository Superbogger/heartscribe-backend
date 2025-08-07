// import { Request, Response, NextFunction } from 'express';
// import * as jwt from 'jsonwebtoken';
// import { users, User } from '../models/user';
// /// <reference path="../types/global.d.ts" />


// interface AuthedRequest extends Request {
//   user?: {
//     id: number;
//     username: string;
//   };
// }
// //REWRITE: see
// //https://blog.logrocket.com/extend-express-request-object-typescript/?utm_source=chatgpt.com
// //https://github.com/DefinitelyTyped/DefinitelyTyped/issues/47741?utm_source=chatgpt.com
// //https://github.com/sunnyy02/extend-request-type
// //https://dev.to/nikhilagr15/how-i-fixed-my-typescript-setup-issue-property-user-does-not-exist-on-type-request-46fj?utm_source=chatgpt.com

// //https://github.com/DefinitelyTyped/DefinitelyTyped/issues/47741?utm_source=chatgpt.com
// //https://stackoverflow.com/questions/44383387/typescript-error-property-user-does-not-exist-on-type-request?utm_source=chatgpt.com
// export const isUserAuthenticated = (req:  AuthedRequest, res: Response, next: NextFunction) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith('Bearer ')) {
//     return res.status(401).json({ error: 'Missing or malformed Authorization header' });
//   }

//   const token = authHeader.split(' ')[1];

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET!) as Pick<User, 'id' | 'username'>;
//     req.user  = decoded;
//     next();
//   } catch (err) {
//     return res.status(403).json({ error: 'Invalid or expired token' });
//   }
// };



import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'


interface AuthPayload {
  id: string
  username: string
}

export interface AuthedRequest extends Request {
  user?: AuthPayload
}

export const isUserAuthenticated = (req: AuthedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as AuthPayload
    req.user = decoded
    next()
  } catch {
    res.status(403).json({ error: 'Invalid or expired token' })
  }
}
