from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class UserOut(ORMModel):
    id: str
    email: str
    nickname: str | None = None
    role: str


class AuthOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class AuthRegisterIn(BaseModel):
    email: str
    password: str = Field(min_length=6, max_length=128)
    nickname: str | None = Field(default=None, max_length=100)


class AuthLoginIn(BaseModel):
    email: str
    password: str = Field(min_length=6, max_length=128)


class ExportWordIn(BaseModel):
    include_outline: bool = False


class ProjectCreate(BaseModel):
    title: str
    mode: str = "guide"
    genre: str = "female_novel"
    book_type: str | None = None
    format: str = "novel"
    writing_style: str = "modern_romance"
    workflow_id: str = "official_guided_novel"


class ProjectUpdate(BaseModel):
    title: str | None = None
    mode: str | None = None
    status: str | None = None
    genre: str | None = None
    book_type: str | None = None
    format: str | None = None
    writing_style: str | None = None
    workflow_id: str | None = None


class ProjectOut(ORMModel):
    id: str
    title: str
    mode: str
    status: str
    genre: str
    book_type: str
    format: str
    writing_style: str
    workflow_id: str
    word_count: int
    created_at: datetime
    updated_at: datetime


class SettingsIn(BaseModel):
    genre: str | None = None
    world_view: str | None = None
    characters: dict[str, Any] | None = None
    relationship_map: dict[str, Any] | None = None
    conflict_system: dict[str, Any] | None = None
    raw_content: str | None = None


class SettingsOut(SettingsIn, ORMModel):
    id: str
    project_id: str


class ChapterCreate(BaseModel):
    chapter_number: int
    title: str
    outline: str | None = None
    content: str | None = None
    status: str = "outline"


class ChapterUpdate(BaseModel):
    title: str | None = None
    outline: str | None = None
    content: str | None = None
    status: str | None = None


class ChapterOut(ORMModel):
    id: str
    project_id: str
    chapter_number: int
    title: str
    outline: str | None = None
    content: str | None = None
    word_count: int
    status: str
    created_at: datetime
    updated_at: datetime


class GenerateRequest(BaseModel):
    prompt: str
    mode: str = "continue"
    context: str | None = None
    style: str | None = None
    book_type: str | None = None
    rag_notes: list[dict[str, Any]] | None = None
    provider: str = "deepseek"
    model: str = "deepseek-chat"


class GenerateResponse(BaseModel):
    content: str
    provider: str = "deepseek"
    model: str = "deepseek-chat"
    fallback: bool = False


class AgentChatRequest(BaseModel):
    project_id: int | str
    message: str
    conversation_id: str | None = None
    workflow_id: str = "official_guided_novel"
    writing_style: str | None = None
    book_type: str | None = None
    rag_notes: list[dict[str, Any]] | None = None
    provider: str = "deepseek"
    model: str = "deepseek-chat"


class AgentRunCreate(BaseModel):
    project_id: int | str
    conversation_id: str | None = None
    workflow_id: str = "official_guided_novel"
    step_key: str | None = None
    input: dict[str, Any] = Field(default_factory=dict)
    provider: str = "deepseek"
    model: str = "deepseek-chat"


class MessageOut(ORMModel):
    id: str
    conversation_id: str
    role: str
    content: str
    meta: dict[str, Any] | None = None
    created_at: datetime


class ConversationOut(ORMModel):
    id: str
    project_id: int | str
    title: str | None = None
    created_at: datetime
    updated_at: datetime


class ArtifactOut(ORMModel):
    id: str
    project_id: int | str
    run_id: str | None = None
    kind: str
    title: str
    content: str
    status: str
    meta: dict[str, Any] | None = None
    created_at: datetime
    updated_at: datetime


class ApprovalRequestOut(ORMModel):
    id: str
    project_id: int | str
    conversation_id: str | None = None
    run_id: str
    artifact_id: str
    request_type: str
    status: str
    selected_candidate: str | None = None
    decision_note: str | None = None
    meta: dict[str, Any] | None = None
    created_at: datetime
    updated_at: datetime


class AgentRunOut(ORMModel):
    id: str
    project_id: int | str
    conversation_id: str | None = None
    workflow_id: str
    step_key: str
    status: str
    provider: str
    model: str
    input: dict[str, Any] | None = None
    output: dict[str, Any] | None = None
    error: str | None = None
    current_step: str | None = None
    created_at: datetime
    updated_at: datetime


class AgentChatResponse(BaseModel):
    conversation: ConversationOut
    user_message: MessageOut
    assistant_message: MessageOut
    run: AgentRunOut
    artifact: ArtifactOut | None = None


class ArtifactRejectRequest(BaseModel):
    feedback: str


class ArtifactConfirmRequest(BaseModel):
    candidate_key: str | None = None


class ArtifactPatchRequest(BaseModel):
    selected_text: str
    instruction: str
    start_offset: int
    end_offset: int


class WorkflowStepOut(BaseModel):
    step_key: str
    title: str
    position: int
    requires_confirmation: bool
    selection_mode: str = "single"
    candidate_count: int = 1
    artifact_kind: str | None = None
    prompt_template: str | None = None
    auto_next: bool = True


class WorkflowOut(BaseModel):
    id: str
    name: str
    version: str
    description: str | None = None
    content_type: str
    is_official: bool
    book_types: list[str] | None = None
    intervention_mode: str = "milestone"
    source: str = "official"
    owner_user_id: int | None = None
    steps: list[WorkflowStepOut]


class WorkflowCopyIn(BaseModel):
    name: str | None = None


class WorkflowUpdateIn(BaseModel):
    name: str | None = None
    description: str | None = None
    intervention_mode: str | None = None
    book_types: list[str] | None = None


class WorkflowStepUpdateIn(BaseModel):
    title: str | None = None
    prompt_template: str | None = None
    requires_confirmation: bool | None = None
    selection_mode: str | None = None
    candidate_count: int | None = Field(default=None, ge=1, le=5)
    artifact_kind: str | None = None
    auto_next: bool | None = None
