import logging
import traceback

from fastapi import Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from . import exceptions

# ロガーの設定
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def resource_not_found_exception_handler(
    request: Request, exc: exceptions.ResourceNotFound
):
    logger.info(f"Resource not found: {exc}")
    return JSONResponse(
        status_code=status.HTTP_404_NOT_FOUND,
        content={
            "code": "RESOURCE_NOT_FOUND",
            "message": str(exc) or "指定されたリソースが見つかりませんでした。",
        },
    )


async def resource_conflict_exception_handler(
    request: Request, exc: exceptions.ResourceConflict
):
    logger.warning(f"Resource conflict: {exc}")
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={
            "code": "RESOURCE_CONFLICT",
            "message": str(exc) or "リソースが競合しています。",
        },
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError):
    details = []
    for error in exc.errors():
        details.append({"field": error.get("loc"), "message": error.get("msg")})
    logger.info(f"Input validation error: {details}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        content={
            "code": "INPUT_VALIDATION_ERROR",
            "message": "入力内容に誤りがあります。",
            "details": details,
        },
    )


async def invalid_input_exception_handler(
    request: Request, exc: exceptions.InvalidInputError
):
    details = None
    if exc.field:
        details = [{"field": exc.field, "message": exc.message}]
    logger.info(f"Invalid input: {exc.message}, Details: {details}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        content={
            "code": "INPUT_VALIDATION_ERROR",
            "message": exc.message,
            "details": details,
        },
    )


async def general_exception_handler(request: Request, exc: Exception):
    error_traceback = traceback.format_exc()
    logger.error(f"Unhandled exception: {exc}\n{error_traceback}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "code": "INTERNAL_SERVER_ERROR",
            "message": "サーバー内部でエラーが発生しました。",
        },
    )


def add_exception_handlers(app):
    app.add_exception_handler(
        exceptions.ResourceNotFound, resource_not_found_exception_handler
    )
    app.add_exception_handler(
        exceptions.ResourceConflict, resource_conflict_exception_handler
    )
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(
        exceptions.InvalidInputError, invalid_input_exception_handler
    )
    app.add_exception_handler(Exception, general_exception_handler)
