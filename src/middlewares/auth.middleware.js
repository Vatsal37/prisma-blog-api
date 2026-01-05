import prisma from "../db/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const verifyJWT = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    if(!token) {
        throw new ApiError(401, "Unauthorized request");
    }
    let decodedToken;
    try {
        decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    } catch (error) {
        throw new ApiError(401, "Invalid Access Token");
    }
    const user = await prisma.user.findUnique({
        where: {
            id: decodedToken.userId
        },
        select: {
            id: true,
            name: true,
            email: true,
            profileImage: true,
            profileImageId: true
        }
    })

    if(!user) {
        throw new ApiError(401, "Invalid Access Token");
    }
    req.user = user;
    next();
})

export { verifyJWT}