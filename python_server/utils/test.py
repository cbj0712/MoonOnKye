# sentiment_service.py
from transformers import pipeline
from model_loader import get_classifier  # ← 싱글턴 가져오기

BASE_TEMPERATURES = {"분노": 100, "짜증": 80, "비꼼&반어": 60, "중립": 40, "긍정": 20}
id2label = {0: "분노", 1: "짜증", 2: "비꼼&반어", 3: "중립", 4: "긍정"}
label2id = {v: k for k, v in id2label.items()}
BEST_WEIGHTS = {'text': 0.6, 'context': 0.2, 'special_char': 0.2}

def get_final_prediction(model_output, text, context_temp, weights):
    probabilities = {id2label.get(int(p['label'].split('_')[1]), "알 수 없음"): p['score']
                     for p in model_output if p['label'].startswith('LABEL_')}
    probabilities.pop("알 수 없음", None)

    special_char_score = (text.count('ㅋ') * 0.05) + (text.count('!') * 0.02) - (text.count('ㅠ') * 0.03)
    final_scores = {emotion: 0.0 for emotion in id2label.values()}

    for emotion, prob in probabilities.items():
        if emotion in final_scores:
            final_scores[emotion] += prob * weights['text']

    if context_temp > 50:
        temp_effect = (context_temp / 100) * weights['context']
        if '비꼼&반어' in final_scores: final_scores['비꼼&반어'] += temp_effect
        if '긍정' in final_scores: final_scores['긍정'] -= temp_effect
    else:
        temp_effect = ((50 - context_temp) / 50) * weights['context']
        if '긍정' in final_scores: final_scores['긍정'] += temp_effect
        if '비꼼&반어' in final_scores: final_scores['비꼼&반어'] -= temp_effect

    if '비꼼&반어' in final_scores: final_scores['비꼼&반어'] += special_char_score * weights['special_char']
    if '긍정' in final_scores: final_scores['긍정'] += special_char_score * weights['special_char']

    return max(final_scores, key=final_scores.get)

def calculate_current_temperature(final_emotion_name, model_output):
    emotion_id = label2id.get(final_emotion_name)
    if emotion_id is None:
        return 50
    score = next((item['score'] for item in model_output if item['label'] == f'LABEL_{emotion_id}'), 0.7)
    return round(BASE_TEMPERATURES.get(final_emotion_name, 50) * score)

def analyze_sentiment_with_context(text: str, context_temp: float = 50.0):
    if not text:
        return {"error": "분석할 텍스트가 없습니다."}

    try:
        clf = get_classifier(device=-1)  # GPU면 0으로
        model_output = clf(text, top_k=5)

        final_emotion_name = get_final_prediction(model_output, text, context_temp, BEST_WEIGHTS)
        current_temp = calculate_current_temperature(final_emotion_name, model_output)

        return {
            "final_emotion": final_emotion_name,
            "current_temperature": current_temp,
            "ai_details": model_output
        }
    except Exception as e:
        print(f"분석 중 오류 발생: {e}")
        return {"error": "분석 중 오류가 발생했습니다."}

if __name__ == '__main__':
    test_text = "참 잘했어요 ㅋㅋㅋ"
    test_temp = 80.0
    print(analyze_sentiment_with_context(test_text, test_temp))
