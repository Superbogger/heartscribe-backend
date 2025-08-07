import { Request, Response, NextFunction } from 'express'
import { GuestEntry } from '../models/guestEntry'
import { GuestBook, IGuestBook } from '../models/guestbook'
import { Types } from 'mongoose'
import type { HydratedDocument } from 'mongoose'
import mongoose from 'mongoose'
import fs from 'fs/promises'
import path from 'path'
import { broadcastToGuestbookRoom } from '../server'




// POST /api/guest-entries/:publicId
export const createGuestEntry = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const publicId: string = req.params.publicId
      const { guestUUID, name, comment, date } = req.body
      const file = req.file
      const imageUrl = file ? `/uploads/${file.filename}` : ''
      const socketId = req.header('x-socket-id');

      if (!socketId) {
        return res.status(400).json({ error: 'Missing x-socket-id header' });
      }
  
      // 1. Check guestbook existence
      const guestbook: HydratedDocument<IGuestBook> | null = await GuestBook.findOne({ publicId })
      if (!guestbook) return res.status(404).json({ error: 'Guestbook not found' })
  
      if (!name || !comment) {
        return res.status(400).json({ error: 'Name and comment are required' })
      }
  
      // 2. Create entry in MongoDB
      const entry = await GuestEntry.create({
        guestUUID,
        name,
        comment,
        date: new Date(date), // ensure it's a Date object
        imageUrl,
        guestBookId: guestbook._id
      })



      broadcastToGuestbookRoom(
        publicId,
        'guestentry:created',
        entry,
        socketId 
      );
  

      //append guestbook to UserArray (ref)
      await GuestBook.findByIdAndUpdate(guestbook._id, {
        $push: { entries: entry._id }
      })
      res.status(201).json(entry)
    } catch (err) {
      next(err)
    }
  }


// GET /api/guest-entries/:publicId
export const getAllEntriesForGuestbook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const publicId = req.params.publicId

    const guestbook = await GuestBook.findOne({ publicId }).populate({
      path: 'entries',
      options: { sort: { date: -1 } }
    })

    if (!guestbook) return res.status(404).json({ error: 'Guestbook not found' })

    res.status(200).json(guestbook.entries)
  } catch (err) {
    next(err)
  }
}


  interface AuthedRequest extends Request {
    user: {
      id: string // now it's MongoDB ObjectId
      username: string
    }
  }
  

// DELETE /api/guest-entries/:publicId/:entryID ⚛️
export const deleteGuestEntryById = async (req: AuthedRequest, res: Response, next: NextFunction) => {
  const session = await mongoose.startSession()
  session.startTransaction()


    try {
      const { 
        publicId/*guestbook string(gb_ajhn82)*/,
        entryID /*ObjectId*/ } = req.params
        const socketId = req.header('x-socket-id');

      if (!socketId) {
        return res.status(400).json({ error: 'Missing x-socket-id header' });
      }
  
  

      //find if guestbook exists ( where entry lives)
      const guestbook = await GuestBook.findOne({ publicId }).session(session)
      if (!guestbook) return res.status(404).json({ error: 'Guestbook not found' })
  

    
      if (guestbook.userID.toString() !== req.user.id)
        return res.status(403).json({ error: 'Unauthorized to delete this entry' })
  
      const deletedEntry = await GuestEntry.findOneAndDelete({
        _id: entryID,
        guestBookId: guestbook._id
      }).session(session)
  
      if (!deletedEntry)
        return res.status(404).json({ error: 'Entry not found' })
  
      await GuestBook.findByIdAndUpdate(guestbook._id, {
        $pull: { entries: deletedEntry._id }
      }).session(session)

      
    // Optional image file cleanup
      if (deletedEntry.imageUrl) {
      const filePath = path.join(__dirname, '../../uploads', path.basename(deletedEntry.imageUrl))
      try {
        await fs.unlink(filePath)
      } catch (fileErr) {
        await session.abortTransaction()
        return res.status(500).json({ error: 'Failed to delete image file' })
      }
    }


    broadcastToGuestbookRoom(
      publicId,
      'guestentry:deleted',
      entryID,
      socketId 
    );


      await session.commitTransaction()
      res.status(204).send()
    } catch (err) {
      next(err)
    }
    finally {
      session.endSession()
    }
  }