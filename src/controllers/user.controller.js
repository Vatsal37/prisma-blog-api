import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import prisma from '../db/prisma.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import bcrypt from 'bcrypt';
import { generateAccessToken, generateRefreshToken } from '../utils/token.js';
import { cloudinary, uploadOnCloudinary } from '../utils/cloudinary.js';

const generateAccessAndRefreshTokens = async (user) => {
    try {
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user.id);
        await prisma.user.update({
            where: {
                id: user.id
            },
            data: {
                refreshToken
            }
        })
        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating access and refresh tokens");
    }

}

const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    if([name, email, password].some(field => field?.trim() === '')) {
        throw new ApiError(400, "All fields are required");
    }

    const existingUser = await prisma.user.findUnique({
        where: {
            email
        }
    })

    if(existingUser) {
        throw new ApiError(409,  "User with this Email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword
        },
    })

    const { password: _, ...createdUser } = newUser;

    return res
    .status(201)
    .json(
        new ApiResponse(201, createdUser, "User registered Successfully")
    )
})

const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if([email, password].some(field => field?.trim() === '')) {
        throw new ApiError(400, "Email and Password are required");
    }

    const user = await prisma.user.findUnique({
        where: {
            email
        }
    })

    if(!user) {
        throw new ApiError(404, "User does not exist");
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if(!isPasswordCorrect) {
        throw new ApiError(401, "Invalid Credentials");
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user);
    const { password: _, refreshToken:__, ...loggedInUser } = user;

    const options = {
        httpOnly: true,
        secure: true,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    } 

    return res
    .status(200)
    .cookie('accessToken', accessToken, options)
    .cookie('refreshToken', refreshToken, options)
    .json(
        new ApiResponse(200, {user: loggedInUser, accessToken, refreshToken}, "User logged in Successfully")
    )
})

const updateProfileImage = asyncHandler(async (req, res) => {
    if(!req.file) {
        throw new ApiError(400, "Profile image is required");
    }

    const uploadResult = await uploadOnCloudinary(req.file?.path);
    if(!uploadResult) {
        throw new ApiError(500, "Something went wrong while uploading profile image");
    }

    if(req.user.profileImageId) {
        await cloudinary.uploader.destroy(req.user.profileImageId);
    }

    const updatedUser = await prisma.user.update({
        where: {
            id: req.user.id
        },
        data: {
            profileImage: uploadResult.secure_url,
            profileImageId: uploadResult.public_id
        },
        select: {
            id: true,
            name: true,
            email: true,
            profileImage: true
        }
    });

    return res
    .status(200)
    .json(
        new ApiResponse(200, updatedUser, "Profile image updated successfully")
    )
})

export {
    registerUser,
    loginUser,
    updateProfileImage
}