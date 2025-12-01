import styles from '../../Chat.module.css';
import axios from 'axios';
import { useState } from 'react';

export default function ChatPopUp({ state, setters, actions, API }) {
    const { emotionalAnalysisResult, userInputMessage, alternativeSentences, roomDegree } = state;
    const { setUserInputMessage, setAlternativeSentences, setIsError, setRoomDegree, setEmotionalAnalysisResult, setIsCheckEmotion, setIsShowPopUp, getTemperatureClass, setChangeDegree } = setters;
    const { sendMessage, triggerFeedback } = actions;
    const { API_RESPONSE_URL } = API;

    const [isCreate, setIsCreate] = useState(false);
    const [dotCount, setDotCount] = useState(1);

    const createAlternativeSentence = async () => {
        setIsCreate(true);
        setDotCount(1);

        let timerId;

        try {
            timerId = setInterval(() => {
                setDotCount(prev => (prev % 3) + 1);
            }, 500);

            const response = await axios.post(API_RESPONSE_URL + 'alternative_sentences', {sentence: userInputMessage.trim()});

            if (response.status === 200) {
                setAlternativeSentences(response.data.refined);
            }
        } catch(e) {
            setIsError({type: 'SERVER ERROR', message: `[SYSTEM] 채팅의 대체 문장 생성 중 오류가 발생했습니다: ${e}`});
        } finally {
            if (timerId) 
                clearInterval(timerId);

            setIsCreate(false);
            setDotCount(1);
        }
    };

    const roomDegreeChange = (emotion) => {
        let changeDegree = 0;

        switch (emotion) {
            case '비꼼&반어':
                changeDegree = 5; 
                break;
            case '짜증':
                changeDegree = 8; 
                break;
            case '분노':
                changeDegree = 10; 
                break;
            default:
                break;
        }

        setChangeDegree(changeDegree);
        setRoomDegree(roomDegree + changeDegree > 100 ? 100 : roomDegree + changeDegree);
        triggerFeedback();
    };

    const setPopUpClose = () => {
        setIsCheckEmotion(false);
        setEmotionalAnalysisResult({emotion: '', degree: 0});
        setAlternativeSentences('');
        setIsShowPopUp(false);
    };

    return (
        <div className={`${styles.popUp} ${getTemperatureClass(emotionalAnalysisResult.degree)}`}>
            <p className={styles.popUpTitle}> {emotionalAnalysisResult.emotion} ({emotionalAnalysisResult.degree}℃) </p>
            <p className={styles.popUpRecommend}>문장이 수정되었습니다</p>
            {
                isCreate ? (
                    <p className={styles.popUpMessage}> 대체 문장 생성 중{'.'.repeat(dotCount)} </p>
                ) : (
                !alternativeSentences
                    ? (
                        <button 
                            type='button' 
                            className={styles.popUpMessageButton}
                            onClick={createAlternativeSentence}
                            > 
                            대체 문장 생성 
                        </button>
                    )
                    : (
                        <p className={styles.popUpMessage}> 
                            {alternativeSentences} 
                        </p>
                    )
                )
            }
            <div className={styles.buttonArea}>
                {
                    alternativeSentences && (
                        <>
                            <button 
                                type='button'
                                className={`${styles.popUpButton} ${styles.sentenceSendButton}`} 
                                onClick={() => {
                                    sendMessage(alternativeSentences);
                                    setUserInputMessage('');
                                    setPopUpClose();
                                }}>
                                    전송
                            </button>
                            <button 
                                type='button' 
                                    onClick={() => {
                                    setUserInputMessage(alternativeSentences);
                                    setPopUpClose();
                                }}
                                className={styles.popUpButton}
                                > 
                                수정
                            </button>
                        </>
                    )
                }
                <button 
                    type='button'
                    className={`${styles.popUpButton} ${styles.rejectButton}`}
                    onClick={() => {
                        sendMessage(userInputMessage);
                        roomDegreeChange(emotionalAnalysisResult.emotion);
                        setUserInputMessage('');
                        setPopUpClose();
                    }}> 
                        무시 
                    </button>
            </div>
        </div>
    );
}