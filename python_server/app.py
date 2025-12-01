import sys, os, logging

from flask import Flask, request, jsonify
from flask_cors import CORS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from utils.model_registry import ModelRegistry
from utils.services import analyze_sentiment, polite_rewrite
from utils.sentence_check import sentence_check
from settings import settings

app = Flask(__name__)
CORS(app)

log = logging.getLogger('app')
logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s [%(name)s] %(message)s')

app.config['MAX_CONTENT_LENGTH'] = 32 * 1024

print("[SERVER] 모델 호출")

POLITE_MODEL = ModelRegistry.get_polite_model()
SENTIMENT_MODEL = ModelRegistry.get_sentiment_model()
POLITE_TOKENIZER = ModelRegistry.get_polite_tokenizer()

print("[SERVER] 모든 모델/토크나이저 로딩 완료.")
print("[SERVER] 서버 부팅 완료")

@app.after_request
def _headers(resp):
    resp.headers['Referrer-Policy'] = 'no-referrer-when-downgrade'
    return resp

@app.route('/')
def server_test():
    return jsonify({'message': 'Server Boot On'}), 200

@app.route('/sentence_check', methods=['POST'])
def sentence_check_request():
    try:
        data = request.get_json(force=True, silent=False) or {}
        sentence = data.get('sentence', '')

        if not sentence:
            return jsonify({'error': 'sentence가 비어 있습니다'}), 400

        response = sentence_check(sentence)

        print(response)

        if response:
            return jsonify({
                'sentence': response[0],
                'diff_words': response[1],
                'error_word_position': response[2]
            }), 200
        else:
            return jsonify({'error': '맞춤법 검사가 실패했습니다'}), 200
    except Exception as e:
        log.exception(f'[Server] 맞춤법 검사 중 오류가 발생했습니다: {e}')
        return jsonify({'error': 'internal error'}), 500

@app.route('/analysis', methods=['POST'])
def sentence_analysis():
    data = request.get_json(force=True) or {}
    sentence = data.get('sentence', '')
    degree = data.get('degree', 50)

    if not isinstance(sentence, str) or not sentence.strip():
        return jsonify({'error': 'sentence가 비어 있거나 문자열이 아닙니다'}), 400

    try:
        degree = float(degree)
    except Exception as e:
        return jsonify({'error': 'degree는 숫자여야 합니다'}), 400

    if not (0.0 <= degree <= 100.0):
        return jsonify({'error': 'degree는 0~100 범위여야 합니다'}), 400

    senti = analyze_sentiment(sentence, degree, SENTIMENT_MODEL)
    if 'error' in senti:
        return jsonify({'error': f'감정 분석 중 오류 발생: {senti["error"]}'}), 502

    if senti['final_emotion'] in settings.REWRITE_SKIP_EMOTIONS:
        return senti

    polite = polite_rewrite(sentence, POLITE_MODEL, POLITE_TOKENIZER)
    if "error" in polite:
        return jsonify({"error": f"대체 문장 생성 중 오류가 발생했습니다: {polite['error']}"}), 502

    return jsonify({
        "sentence": senti,
        "polite": polite,
    }), 200

@app.route('/emotional_analysis', methods=['POST'])
def emotional_analysis_request():
    data = request.get_json(force=True) or {}
    sentence = data.get('sentence', '')
    degree = data.get('degree', 50)
        
    if not isinstance(sentence, str) or not sentence.strip():
        return jsonify({'error': 'sentence가 비어 있거나 문자열이 아닙니다'}), 400
        
    try:
        degree = float(degree)
    except Exception as e:
        return jsonify({'error': 'degree는 숫자여야 합니다'}), 400
        
    if not (0.0 <= degree <= 100.0):
        return jsonify({'error': 'degree는 0~100 범위여야 합니다'}), 400

    senti = analyze_sentiment(sentence, degree, SENTIMENT_MODEL)
    if 'error' in senti:
        return jsonify({'error': f'감정 분석 중 오류 발생: {senti["error"]}'}), 502

    return jsonify(senti), 200

@app.route('/alternative_sentences', methods=['POST'])
def create_alternative_sentences():
    data = request.get_json(force=True) or {}
    sentence = data.get('sentence', '')

    polite = polite_rewrite(sentence, POLITE_MODEL, POLITE_TOKENIZER)
    if "error" in polite:
        return jsonify({"error": f"대체문장 생성 중 오류가 발생했습니다: {polite['error']}"}), 502

    return jsonify(polite), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)