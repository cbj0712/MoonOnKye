import logging, time
from transformers import pipeline, AutoTokenizer, AutoModelForCausalLM
import torch
from peft import PeftModel
from settings import polite_model_path, sentiment_model_path, settings

log = logging.getLogger('registry')

class ModelRegistry:
    polite = None
    sentiment = None
    tokenizer = None

    @classmethod
    def get_polite_model(cls):
        if cls.polite is None:
            print('[SERVER] KoAlpaca 모델 최초 로딩 시도')
            cls.polite = cls._polite_model_load()

        return cls.polite

    @classmethod
    def get_sentiment_model(cls):
        if cls.sentiment is None:
            print('[SERVER] Sentiment 모델 최초 로딩 시도')
            cls.sentiment = cls._sentiment_model_load()

        return cls.sentiment

    @classmethod
    def get_polite_tokenizer(cls):
        if cls.tokenizer is None:
            print('[SERVER] Polite Tokenizer 최초 로딩 시도')
            cls.tokenizer = cls._polite_tokenizer_load()

        return cls.tokenizer

    @classmethod
    def _polite_model_load(cls):
        path = polite_model_path()
        start_time = time.perf_counter()

        try:
            print('[SERVER] KoAlpaca 모델 로딩 시도')

            tokenizer = AutoTokenizer.from_pretrained(path)

            use_bf16 = torch.cuda.is_available() and torch.cuda.is_bf16_supported()
            model_dtype = torch.bfloat16 if use_bf16 else torch.float16 if torch.cuda.is_available() else torch.float32

            model = AutoModelForCausalLM.from_pretrained(
                settings.KOALPACA_BASE_MODEL,
                dtype=model_dtype,
                device_map='auto'
            )

            model.resize_token_embeddings(len(tokenizer))

            model = PeftModel.from_pretrained(model, path)
            model.eval()

            end_time = time.perf_counter()
            print(f'[SERVER] KoAlpaca 모델 로딩 성공: 소요시간 {end_time - start_time:.4f}초')

            return model
        except Exception as e:
            print(f'[Server] KoAlpaca 모델 로딩 실패: {e}')
            return None

    @classmethod
    def _sentiment_model_load(cls):
        path = sentiment_model_path()
        start_time = time.perf_counter()

        try:
            model = pipeline('text-classification', model=path, tokenizer=path)
            end_time = time.perf_counter()
            print(f'[SERVER] Sentiment 모델 로딩 성공: 소요시간 {end_time - start_time:.4f}초')

            return model
        except Exception as e:
            print(f'[Server] Sentiment 모델 로딩 실패: {e}')
            return None

    @classmethod
    def _polite_tokenizer_load(cls):
        path = polite_model_path()
        start_time = time.perf_counter()

        try:
            tokenizer = AutoTokenizer.from_pretrained(path)

            end_time = time.perf_counter()
            print(f'[SERVER] Polite Tokenizer 로딩 성공: 소요시간 {end_time - start_time:.4f}초')

            return tokenizer
        except Exception as e:
            print(f'[Server] Polite Tokenizer 로딩 실패: {e}')
            return None