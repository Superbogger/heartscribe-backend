import { Request, Response } from 'express';
import {User ,IUser} from '../models/user';
import * as jwt from 'jsonwebtoken';
import type { HydratedDocument } from 'mongoose'

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find()
    res.json(users)
  } catch (err) {
    res.status(500).json({ error: 'DB read failed' })
  }
}


export const createUser = async (req: Request, res: Response) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' })
  }

  try {
    const existing = await User.findOne({ username })
    if (existing) {
      return res.status(409).json({ error: 'Username already exists' })
    }

    const newUser: HydratedDocument<IUser> = new User({
      username,
      password, // 🔐 store hashed password in real usage!
      guestbooksOwned: [],
    })

    await newUser.save()
    res.status(201).json(newUser)
  } catch (err) {
    res.status(500).json({ error: 'Failed to create user' })
  }
}



export const loginUser = async (req: Request, res: Response) => {
  const { username, password } = req.body

  try {
    const user = await User.findOne({ username })

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET!,
      { expiresIn: '1h' }
    )

    res.json({ message: 'Login successful', token })
  } catch (err) {
    res.status(500).json({ error: 'Login failed' })
  }
}



interface AuthedRequest extends Request {
  user: {
    id: string // now it's MongoDB ObjectId
    username: string
  }
}


export const whoAmI = (req: AuthedRequest, res: Response) => {
  res.json({ name: req.user.username })
}