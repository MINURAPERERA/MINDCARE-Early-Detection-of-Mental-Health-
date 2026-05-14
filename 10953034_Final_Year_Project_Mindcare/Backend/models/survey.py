from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field

AnswerInt = Literal[0, 1, 2, 3]

class SurveySubmission(BaseModel):
    q1_sleep: AnswerInt = Field(..., description="How would you rate your sleep quality this week? (0=Great, 3=Very poor)")
    q2_anxiety: AnswerInt = Field(..., description="How often have you felt nervous or anxious?")
    q3_mood: AnswerInt = Field(..., description="How often have you felt down, depressed, or hopeless?")
    q4_energy: AnswerInt = Field(..., description="How often have you had low energy or felt fatigued?")
    q5_focus: AnswerInt = Field(..., description="How difficult has it been to concentrate on things?")


class SurveyResult(BaseModel):
    total_score: int
    risk_level: str         
    suggested_action: str
    saved_to_history: bool
    assessed_at: str        
