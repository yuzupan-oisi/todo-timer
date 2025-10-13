# app/exceptions.py
class InvalidInputError(Exception):
    def __init__(self, message: str, field: list = None):
        self.message = message
        self.field = field


class ResourceNotFound(Exception):
    pass


class ResourceConflict(Exception):
    def __init__(self, message: str):
        self.message = message
