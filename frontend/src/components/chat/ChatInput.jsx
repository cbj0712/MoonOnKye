import sendButton from '../../assets/sendButton.svg';
import spellCheckIcon from '../../assets/check.svg';
import styles from '../../Chat.module.css';
import axios from 'axios';

export default function ChatInput({ state, setters, actions, API }) {
    const { roomDegree, isAPIConnected, isCheckEmotion, userInputMessage, isConnected, isSentenceCheck, changeDegree, showTemperatureFeedback } = state;
    const { setIsError, setIsShowPopUp, setEmotionalAnalysisResult, setRoomDegree, setIsCheckEmotion, setUserInputMessage, setIsSentenceCheck, getTemperatureClass, setSentenceCheckResult, setChangeDegree } = setters;
    const { sendMessage, triggerFeedback } = actions;
    const { API_RESPONSE_URL } = API;

    const handleMessageSumbit = async (e) => {
        e.preventDefault();

        const message = userInputMessage.trim();

        if (message && isAPIConnected) {
            if (!isCheckEmotion) {
                // 감정분석 미진행시 진입
                try {
                    setIsCheckEmotion(true);
                    const response = await axios.post(API_RESPONSE_URL + 'emotional_analysis', {sentence: message, degree: roomDegree});

                    if (response.status === 200) {
                        const emotion = response.data.final_emotion;
                        const degree = response.data.current_temperature;

                        setEmotionalAnalysisResult({
                            emotion,
                            degree,
                        });

                        if (['분노', '짜증', '비꼼&반어'].includes(emotion)) {
                            setIsShowPopUp(true);
                        } else {
                            if (emotion === '긍정') {
                                setRoomDegree(prev =>
                                    prev - 5 > 0 ? prev - 5 : 0
                                );
                                setChangeDegree(-5);
                                triggerFeedback();
                            }
                            sendMessage(message);
                            setUserInputMessage('');
                        }
                    }
                } catch(e) {
                    setIsError({type: 'SERVER ERROR', message: `[SYSTEM] 채팅의 감정 분석 중 오류가 발생했습니다: ${e}`});
                }
            } else {

            }
        } else {
            if (isConnected) {
                setIsError({type: 'SERVER ERROR', message: '[SYSTEM] API 서버와 연결되지 않았습니다'});
            } else {
                setIsError({type: 'USER ERROR', message: '[SYSTEM] 채팅 메시지가 입력되지 않았습니다'});
            }
        }
    };

    const sentenceCheck = async(e) => {
        e.preventDefault();

        const message = userInputMessage.trim();

        if (message && isAPIConnected) {
            if (!isSentenceCheck) {
                // 맞춤법 검사  미진행시 진입
                try {
                    setIsSentenceCheck(true);
                    const response = await axios.post(API_RESPONSE_URL + 'sentence_check', {sentence: message});

                    if (response.status === 200) {
                        setSentenceCheckResult({
                            sentence: response.data.sentence,
                            position: response.data.error_word_position,
                        });
                    }
                } catch(e) {
                    setIsError({type: 'SERVER ERROR', message: `[SYSTEM] 채팅의 맞춤법 중 오류가 발생했습니다: ${e}`});
                }
            } else {

            }
        } else {
            if (isConnected) {
                setIsError({type: 'SERVER ERROR', message: '[SYSTEM] API 서버와 연결되지 않았습니다'});
            } else {
                setIsError({type: 'USER ERROR', message: '[SYSTEM] 채팅 메시지가 입력되지 않았습니다'});
            }
        }
    }

    return (
        <form onSubmit={handleMessageSumbit} className={`${styles.userMessageInputForm} ${getTemperatureClass(roomDegree)}`}>
            <p className={styles.degreeArea}>
                {roomDegree}℃
                {
                    showTemperatureFeedback && (
                        <div className={`${styles.changeTemperature} ${changeDegree > 0 ? styles.plusTemp : changeDegree < 0 ? styles.minusTemp : ''}`}>
                            {changeDegree > 0 ? `+${changeDegree}` : changeDegree}
                        </div>          
                    )
                }
            </p>
            <input 
                type='text'
                placeholder='메시지를 입력하세요'
                value={userInputMessage}
                onChange={
                    (e) => {
                        setUserInputMessage(e.target.value);
                        setIsCheckEmotion(false);
                        setIsError({type: '', message: ''});
                    }
                }
                />
            <img
                src={sendButton}
                className={styles.messageSend}
                onClick={handleMessageSumbit}
                alt='전송버튼'
                />
            <img
                className={styles.spellCheck}
                src={spellCheckIcon}
                onClick={sentenceCheck}
                alt="맞춤법 검사"
            />
        </form>
    );
}