import json

from pydantic import AnyHttpUrl, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional, List
import os

class Settings(BaseSettings):
    # Model Path
    MODEL_ROOT: str = './models'
    SENTIMENT_DIR: str = 'sentiment'
    POLITE_DIR: str = 'polite'
    POLITE_IMPL: str = 'kobart'

    # KoAlpaca + LoRA 설정
    KOALPACA_BASE_MODEL: str = 'beomi/KoAlpaca-Polyglot-5.8B'
    KOALPACA_PROMPT_TEMPLATE: str = (
        "### 지시사항: 다음 공격적인 문장을 공손하게 순화하세요.\n"
        "### 입력: {input}\n### 출력:"
    )

    # Device / Loading
    DEVICE: str = ''
    PRELOAD_ON_STARTUP: bool = True

    # 감정/후처리 필요 요소
    TOP_K: int = 3
    ID2LABEL_DEFAULT: dict = {0: '분노', 1: '짜증', 2: '비꼼&반어', 3: '중립', 4: '긍정'}
    BASE_TEMPERATURES: dict = {
        "분노": [80, 100],
        "짜증": [60, 79],
        "비꼼&반어": [40, 59],
        "중립": [20, 39],
        "긍정": [0, 19]
    }
    BEST_WEIGHTS: dict = {'text': 0.6, 'temp': 0.2, 'special_char': 0.2}

    REWRITE_SKIP_EMOTIONS: list[str] = ["긍정", "중립"]

    # 맞춤법 API
    NARAINFOTECH_API_KEY: Optional[SecretStr] = None
    NARAINFOTECH_URI: Optional[AnyHttpUrl] = None

    @field_validator('REWRITE_SKIP_EMOTIONS', mode='before')
    @classmethod
    def _parse_skip_emotions(cls, v):
        if isinstance(v, list):
            return v
        if v is None:
            return ['긍정', '중립']

        if isinstance(v, str):
            s = v.strip()
            if not s:
                return []

            s = (
                s.replace('“', '"').replace('”', '')
                .replace('‘', "'").replace('’', "'")
            )

            if s.startswith('['):
                try:
                    arr = json.loads(s)
                    return [str(x).strip() for x in arr]
                except Exception:
                    pass
            return [x.strip() for x in s.split(',') if x.strip()]
        return v

    model_config = SettingsConfigDict(
        env_file='.env',
        env_file_encoding='utf-8',
        extra='ignore',
    )

settings = Settings()

def path_join(*parts: str) -> str:
    return os.path.join(*parts)

def sentiment_model_path() -> str:
    return path_join(settings.MODEL_ROOT, settings.SENTIMENT_DIR)

def polite_model_path() -> str:
    return path_join(settings.MODEL_ROOT, settings.POLITE_DIR)