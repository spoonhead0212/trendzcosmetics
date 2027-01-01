import express from 'express'
import { login, signUp, forgotPassword, resetPassword, updatePassword, protect, restrictTo, logout, getSession} from '../controller/authController'
import { deleteMe, deleteUser, findUsers, getAllUser, getMe, getUser, updateProfile, updateUser } from '../controller/userController'

const router = express.Router()

router.get('/session', getSession);

// Unprotected
router.post('/login', login)
router.post('/logout', logout)
router.post('/signup', signUp)
router.post('/forgot-password', forgotPassword)
router.patch('/reset-password/:token', resetPassword)

// Protect ALL routes below this line
router.use(protect)

router.get('/me', getMe)
router.patch('/update-profile', updateProfile, deleteMe)
router.patch('/update-password', updatePassword)

// Restrict ALL routes below this line to admin
router.use(restrictTo('admin'))

router.get(
    "/search", 
    findUsers
);

router.get('/', getAllUser)
router.route('/:id')
  .get(getUser)
  .delete(deleteUser)
  .patch(updateUser)


export default router