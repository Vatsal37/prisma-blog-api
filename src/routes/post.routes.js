import { Router } from 'express';
import { verifyJWT } from '../middlewares/auth.middleware.js'; 
import { createPost, deletePost, updatePost } from '../controllers/post.controller.js';
import { upload } from '../middlewares/multer.middleware.js';

const router = Router();

router.route('/create-post').post(verifyJWT, upload.single('image'), createPost)
router.route('/update-post/:postId').patch(verifyJWT, upload.single('image'), updatePost);
router.route('/delete-post/:postId').delete(verifyJWT, deletePost);

export default router;