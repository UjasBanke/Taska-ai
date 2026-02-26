from pydantic import BaseModel
from typing import Optional, List

class SignupModel(BaseModel):
    name: str
    email: str
    password: str

class LoginModel(BaseModel):
    email: str
    password: str

class ChangePasswordModel(BaseModel):
    old_password: str
    new_password: str

class AppModel(BaseModel):
    description: str
    why: Optional[str] = None
    role: Optional[str] = "general"
    title: Optional[str] = None

class AttachmentModel(BaseModel):
    filename: str
    file_type: str  # mime type
    file_size: int
    data: str  # base64 encoded

class RunModel(BaseModel):
    app_id: int
    user_input: str
    attachments: Optional[List[AttachmentModel]] = None

class MemoryModel(BaseModel):
    app_id: int
    event: str
    detail: Optional[str] = None

class TemplateModel(BaseModel):
    app_id: int