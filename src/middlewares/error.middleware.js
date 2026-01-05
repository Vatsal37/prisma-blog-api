import { ApiError } from "../utils/ApiError.js";

const errorhandler = (err, req, res, next) => {
    let error = err;
    if(!(error instanceof ApiError)) {
        const statusCode = error.statusCode || 500;
        const message = error.message || "Something Went Wrong";
        error = new ApiError(statusCode, message);
    }
    console.error(error.stack);

    res
    .status(error.statusCode)
    .json(
        {
            statusCode: error.statusCode,
            success: false,
            message: error.message,
            errors: error.errors || [],
        }
    )
}

export { errorhandler };