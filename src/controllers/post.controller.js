import prisma from "../db/prisma";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { cloudinary, uploadOnCloudinary } from "../utils/cloudinary.js";

const createPost = asyncHandler(async (req, res) => {
    const { title, content } = req.body;
    const authorId = req.user.id;

    if([title, content].some((field) => field?.trim() === '')) {
        throw new ApiError(400, "Title and Content are required to create a post");
    }

    let imageUrl = null;

    if(req.file) {
        const uploadResult = await uploadOnCloudinary(req.file.path);
        imageUrl = uploadResult?.secure_url || null;
    }

    const newPost = await prisma.post.create({
        data: {
            title,
            content,
            imageUrl,
            authorId
        }
    })

    if(!newPost) {
        throw new ApiError(500, "Something went wrong while creating the post");
    }

    return res
    .status(201)
    .json(
        new ApiResponse(201, newPost, "Post created successfully")
    )
})

const updatePost = asyncHandler(async (req, res) => {
    const { postId } = req.params;
    const post = await prisma.post.findUnique({
        where: {
            id: Number(postId)
        }
    })

    if(!post) {
        throw new ApiError(404, "Post not found");
    }

    if(post.authorId !== req.user.id) {
        throw new ApiError(403, "You are not authorized to update this post");
    }

    const { title, content, published } = req.body

    const updatedData = {};
    if(title !== undefined) {
        updatedData.title = title;
    }

    if(content !== undefined) {
        updatedData.content = content;
    }

    if(published !== undefined) {
        updatedData.published = published;
    }

    if(req.file) {
        const uploadResult = await uploadOnCloudinary(req.file?.path);
        if(!uploadResult) {
            throw new ApiError(500, "Something went wrong while uploading the image");
        }

        if(post.imagePublicId) {
            await cloudinary.uploader.destroy(post.imagePublicId);
        }
        updatedData.image = uploadResult.secure_url;
        updatedData.imagePublicId = uploadResult.public_id;
    }

    const updatePost = await prisma.post.update({
        where: {
            id: Number(postId)
        },
        data: updatedData
    })

    if(!updatePost) {
        throw new ApiError(500, "Something went wrong while updating the post");
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200, updatePost, "Post updated successfully")
    )
})

const deletePost = asyncHandler(async (req, res) => {
    const { postId } = req.params;

    const post = await prisma.post.findUnique({
        where: {
            id: Number(postId)
        }
    })

    if(!post) {
        throw new ApiError(404, "Post not found");
    }

    if(post.authorId !== req.user.id) {
        throw new ApiError(403, "You are not authorized to delete this post");
    }

    await prisma.post.delete({
        where: {
            id: Number(postId)
        }
    })

    return res
    .status(200)
    .json(
        new ApiResponse(200, null, "Post deleted successfully")
    )
})

export {
    createPost,
    updatePost,
    deletePost
}