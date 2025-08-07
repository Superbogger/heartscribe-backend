
import { Router } from 'express';
import {
  getAllUsers,
  // getUserById,
  createUser,
  loginUser,
  whoAmI,
  // deleteUserById
} from '../controllers/userController';
import { isUserAuthenticated } from '../middlewares/auth'


const router = Router();


//DISABLED Users should not be concerned about other users
//GET /api/user/   
router.get('/', getAllUsers);
// GET /api/user/:id
// router.get('/:id', getUserById as any);

// POST /api/user/
router.post('/', createUser as any);

// POST /api/user/login
router.post('/login', loginUser as any);

// DELETE /api/user/:id
//router.delete('/:id', deleteUserById as any);



// GET  /api/user/me
// for page refresh - page closing and reopening logic (login sustain)
router.get('/me', isUserAuthenticated as any, whoAmI as any);



export default router;
