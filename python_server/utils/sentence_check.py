import requests
import xml.etree.ElementTree as ET
from dotenv import load_dotenv
import os
import difflib

def sentence_check(sentence):
    load_dotenv()

    json_data = { 'sentence': sentence }
    params = { 'weakOpt': 0 }
    headers = { 'x-api-key': os.getenv('NARAINFOTECH_API_KEY') }

    try:
        response = requests.post(os.getenv('NARAINFOTECH_URI'), json=json_data, headers=headers, params=params)
        response.raise_for_status()

        xml_data = response.text
        root  = ET.fromstring(xml_data)

        corrected_sentence = sentence
        error_word_positions = []
        diff_words = []

        for error_word in root.findall('.//PnuErrorWord'):
            original_word = error_word.find('OrgStr').text
            candidate_word = error_word.find('.//CandWord').text

            corrected_sentence = corrected_sentence.replace(original_word, candidate_word)

            seq = difflib.SequenceMatcher(None, sentence, corrected_sentence)
            for tag, i1, i2, j1, j2 in seq.get_opcodes():
                if tag != 'equal':
                    error_word_positions.append(f'{[j1, j2]}')
                    diff_words.append(f'{corrected_sentence[j1:j2]}')

        if not diff_words:
            return None

        diff_words, error_word_positions = remove_duplicates(diff_words, error_word_positions)

        return corrected_sentence, diff_words, error_word_positions

    except requests.exceptions.RequestException as e:
        print(f'에러 발생: {e}')
        return None

def remove_duplicates(words, positions):
    pairs = list(dict.fromkeys(zip(words, positions)))
    diff_words, positions = zip(*pairs)
    return list(diff_words), list(positions)