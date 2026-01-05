import { Router } from 'express';
import { loginUser, registerUser, updateProfileImage } from '../controllers/user.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/multer.middleware.js';

const router = Router();

router.route('/register').post(registerUser)
router.route('/login').post(loginUser)
router.route('/update-profile-image').patch(verifyJWT, upload.single('image'), updateProfileImage);

export default router;