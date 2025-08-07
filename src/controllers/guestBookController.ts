import { Request, Response } from 'express';
import { IGuestBook, GuestBook } from '../models/guestbook';
import { User } from '../models/user';
import { GuestEntry } from '../models/guestEntry';
import type { HydratedDocument } from 'mongoose'
import mongoose from 'mongoose'
import { broadcastToGuestbookRoom } from '../server'


import { ObjectId } from 'mongodb'





// GET /api/guestbooks/
  export const getAllGuestBooks = async (req: AuthedRequest, res: Response) => {
    try {
      const guestbooks = await GuestBook.find({ userID: req.user!.id }).sort({ createdAt: -1 })
      res.json(guestbooks)
    } catch (err) {
      res.status(500).json({ error: 'DB error while fetching guestbooks' })
    }
  }



// GET /api/guestbook/:publicId (public link)
export const getGuestBookByPublicId = async (req: Request, res: Response) => {
  try {
    const guestbook = await GuestBook.findOne({ publicId: req.params.publicId })
    if (!guestbook) return res.status(404).json({ error: 'Guestbook not found' })
    res.status(200).json(guestbook)
  } catch {
    res.status(500).json({ error: 'DB error while fetching guestbook' })
  }
}

// POST /api/guestbooks/
interface AuthedRequest extends Request {
    user: {
      id: number;
      username: string;
    };
  }
  

  
// POST /api/guestbook/ (authenticated)
export const createGuestBook = async (req: AuthedRequest, res: Response) => {
  const { title } = req.body

  if (!title) return res.status(400).json({ error: 'Title is required' })

  try {
    const newGB = new GuestBook({
      title,
      userID: req.user!.id,
      headerText: 'Your header goes here',
      footerText: 'Your footer goes here',
      imageUrl: '/defaultIMG/IMG_20200509bg.jpg'
    })
    console.log("GB created")
    console.log(newGB.publicId);

    await newGB.save()

    //append guestbook to UserArray (ref)
    await User.findByIdAndUpdate(req.user!.id, {
      $push: { guestbooksOwned: newGB._id }
    })


    res.status(201).json(newGB)
  }  catch (err) {
    console.error('❌ Guestbook creation error:', err)
    res.status(500).json({ error: 'Failed to create guestbook' })
  }
}

// PATCH /api/guestbook/:publicId
export const updateGuestBook = async (req: Request, res: Response) => {
  const { title, isActive, headerText, footerText } = req.body
  const image = req.file
  const update: any = {}

  if (title !== undefined) update.title = title
  if (isActive !== undefined) update.isActive = isActive
  if (headerText !== undefined) update.headerText = headerText
  if (footerText !== undefined) update.footerText = footerText
  if (image) update.imageUrl = `/uploads/${image.filename}`

  try {
    const updated = await GuestBook.findOneAndUpdate(
      { publicId: req.params.publicId },
      { $set: update },
      { new: true }
    )

    if (!updated) return res.status(404).json({ error: 'Guestbook not found' })
    res.status(200).json(updated)
  } catch {
    res.status(500).json({ error: 'Failed to update guestbook' })
  }
}



// DELETE /api/guestbook/:publicId ⚛️
//TODO delete images associated with the entries
export const deleteGuestBook = async (req: AuthedRequest, res: Response) => {
  const session = await mongoose.startSession()
  session.startTransaction()

  try {
    const guestbook = await GuestBook.findOneAndDelete(
      { publicId: req.params.publicId },
      { session }
    )

    const socketId = req.header('x-socket-id');

      if (!socketId) {
        return res.status(400).json({ error: 'Missing x-socket-id header' });
      }
  

    if (!guestbook) {
      await session.abortTransaction()
      session.endSession()
      return res.status(404).json({ error: 'Guestbook not found' })
    }

    await GuestEntry.deleteMany({ guestBookId: guestbook._id }).session(session)

    await User.findByIdAndUpdate(req.user.id, {
      $pull: { guestbooksOwned: guestbook._id }
    }).session(session)

    await session.commitTransaction()
    session.endSession()

    broadcastToGuestbookRoom(
      guestbook.publicId,
      'guestbook:deleted',
      guestbook.publicId,
      socketId
    );

    res.status(204).send()
  } catch (err) {
    await session.abortTransaction()
    session.endSession()
    res.status(500).json({ error: 'Failed to delete guestbook' })
  }
}
