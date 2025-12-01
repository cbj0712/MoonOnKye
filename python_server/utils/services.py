import torch, time
from typing import Dict, Any
from settings import settings

def get_final_prediction(model_output: list, text: str, context_temp: float) -> str:
    weights = settings.BEST_WEIGHTS
    id2label = settings.ID2LABEL_DEFAULT

    probabilities = {
        id2label.get(int(p['label'].split('_')[1]), '알 수 없음'):
            p['score'] for p in model_output if p['label'].startswith('LABEL_')
    }

    if '알 수 없음' in probabilities:
        probabilities.pop('알 수 없음')

    special_char_score = (text.count('ㅋ') * 0.05) + (text.count('!') * 0.02) - (text.count('ㅠ') * 0.03) * weights['special_char']
    final_scores = {emotion: 0.0 for emotion in id2label.values()}

    for emotion, prob in probabilities.items():
        if emotion in final_scores:
            final_scores[emotion] += prob * weights['text']

    if context_temp > 50:
        temp_effect = (context_temp / 100) * weights['temp']

        if '긍정' in final_scores:
            final_scores['긍정'] -= temp_effect
        if '비꼼&반어' in final_scores:
            final_scores['비꼼&반어'] += temp_effect
    else:
        temp_effect = ((50 - context_temp) / 50) * weights['temp']

        if '긍정' in final_scores:
            final_scores['긍정'] += temp_effect
        if '비꼼&반어' in final_scores:
            final_scores['비꼼&반어'] -= temp_effect

    if '긍정' in final_scores:
        final_scores['긍정'] += special_char_score
    if '비꼼&반어' in final_scores:
        final_scores['비꼼&반어'] += special_char_score

    return max(final_scores, key=final_scores.get)

def calculate_current_temperature(emotion_name: str, model_output: list) -> int:
    temp_range = settings.BASE_TEMPERATURES.get(emotion_name)
    if not isinstance(temp_range, list) or len(temp_range) != 2:
        return 50

    min_temp, max_temp = temp_range

    label2id = {v: k for k, v in settings.ID2LABEL_DEFAULT.items()}

    emotion_id = label2id.get(emotion_name)

    if emotion_id is None:
        return 50

    score = next((item['score'] for item in model_output if item['label'] == f'LABEL_{emotion_id}'), None)

    if score is None:
        return 50

    current_temperature = round(min_temp + (score * (max_temp - min_temp)))
    return current_temperature

def analyze_sentiment(text: str, degree: float, model: Any) -> Dict[str, Any]:
    start_time = time.perf_counter()
    print('[SERVER] 문장 감정 분석 작업 시작')

    if model is None:
        return {'error': '감정 분석 모델 모델이 로딩되지 않았습니다'}
    if not text:
        return {'error': '변환할 텍스트가 없습니다'}

    try:
        model_output = model(text, top_k=5)
        final_emotion_name = get_final_prediction(model_output, text, degree)
        current_temp = calculate_current_temperature(final_emotion_name, model_output)

        end_time = time.perf_counter()
        print(f'[SERVER] 문장 감정 분석 작업 종료: 소요시간 {end_time - start_time:.4f}초')

        return {
            'final_emotion': final_emotion_name,
            'current_temperature': current_temp,
        }

    except Exception as e:
        print(f'[SERVER] 문장 감정 분석 중 오류 발생: {e}')
        return {'error': '문장 감정 분석 중 오류가 발생했습니다'}


def polite_rewrite(text: str, model: Any, tokenizer: Any) -> Dict[str, Any]:
    start_time = time.perf_counter()
    print('[SERVER] 모델의 문장 순화 작업 시작')

    if model is None:
        return {'error': '순화 모델이 로딩되지 않았습니다'}
    if not text:
        return {'error': '변환할 텍스트가 없습니다'}

    try:
        prompt = settings.KOALPACA_PROMPT_TEMPLATE.format(input=text)
        inputs = tokenizer(prompt, return_tensors="pt").to(model.device)

        if 'token_type_ids' in inputs:
            del inputs['token_type_ids']

        with torch.inference_mode():
            outputs = model.generate(
                **inputs,
                max_new_tokens=96,
                num_beams=4,
                early_stopping=True,
                length_penalty=1.0,
                no_repeat_ngram_size=3,
                pad_token_id=tokenizer.eos_token_id,
                use_cache=True
            )

        result = tokenizer.decode(outputs[0], skip_special_tokens=True)

        if '### 출력:' in result:
            refined_text = result.split('### 출력:')[-1].strip()
        else:
            refined_text = result.replace(prompt.replace('### 출력:', ''), '').strip()

        if "/" in refined_text:
            refined_text = refined_text.split("/")[0].strip()
        if "(" in refined_text:
            refined_text = refined_text.split("(")[0].strip()
        if "※" in refined_text:
            refined_text = refined_text.split("※")[0].strip()

        end_time = time.perf_counter()
        print(f'[SERVER] 모델의 문장 순화 작업 종료: 소요시간 {end_time - start_time:.4f}초')

        return {'refined': refined_text}
    except Exception as e:
        print(f'[SERVER] 순화 문장 생성 중 오류 발생: {e}')
        return {'error': '순화 모델 생성 중 오류가 발생했습니다'}