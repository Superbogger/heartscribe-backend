import { Router } from 'express';
import {
  getAllGuestBooks,
//   getGuestBookById,
  getGuestBookByPublicId,
  createGuestBook,
  updateGuestBook,
  deleteGuestBook
} from '../controllers/guestBookController';
import { upload } from '../middlewares/upload'
import { isUserAuthenticated } from '../middlewares/auth';

const router = Router();

// GET all guestbooks that belong to a user 
router.get('/', isUserAuthenticated as any ,getAllGuestBooks as any);

// GET specific guestbook by ID
// router.get('/:id', getGuestBookById);

//the guestlink to the guestbook  you received 
router.get('/:publicId', getGuestBookByPublicId as any);



// POST new guestbook (requires auth)
router.post('/', isUserAuthenticated as any, createGuestBook as any);

// PATCH guestbook (title or isActive), requires auth
router.patch('/:publicId', isUserAuthenticated as any,upload.single('image') , updateGuestBook as any);

// DELETE guestbook by ID, requires auth
router.delete('/:publicId', isUserAuthenticated as any, deleteGuestBook as any);

export default router;


//missing: belongsToUser Middleware 