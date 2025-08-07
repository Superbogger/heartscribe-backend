import { Router } from 'express'

import {
  getAllEntriesForGuestbook,
  createGuestEntry,
  deleteGuestEntryById,
} from '../controllers/guestEntryController'
import { isUserAuthenticated } from '../middlewares/auth'
import { upload } from '../middlewares/upload'


const router = Router()

// GET all entries for a specific guestbook (public)
router.get('/:publicId', getAllEntriesForGuestbook as any)

// POST new entry for a specific guestbook (public)
router.post('/:publicId',upload.single('image'), createGuestEntry as any)

// DELETE a specific entry by entryID (admin-only)

// publicID FOREIGN KEY guestbook gb_2j219fr2 Type: costum string
// entryID  KEY         entry                 Type: ObjectId
router.delete('/:publicId/:entryID', isUserAuthenticated as any, deleteGuestEntryById as any)

export default router