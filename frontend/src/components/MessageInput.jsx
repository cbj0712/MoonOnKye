import { useState, useEffect } from 'react';
import styles from '../Chat.module.css';
import axios from 'axios';
import spellCheckIcon from '../assets/check.svg';
import sendButton from '../assets/sendButton.svg';

export default function MessageInput({ sendMessage, isConnected }) {
    const [inputMsg, setInputMsg] = useState('');
    const [temperature, setTemperature] = useState(30);
    const [skipNextCheck, setSkipNextCheck] = useState(false);
    const [isAlternativeLoading, setIsAlternativeLoading] = useState(false);
    const [loadingDots, setLoadingDots] = useState('');
    const [isNew, setIsNew] = useState(false);
    const [analysisTemp, setAnalysisTemp] = useState(0);
    const [showTemperatureFeedback, setShowTemperatureFeedback] = useState(false);
    const [acceptButtonDisabled, setAcceptButtonDisabled] = useState(false);
    const [sentenceWrong, setSentenceWrong] = useState(false);
    const [spellCheckResult, setSpellCheckResult] = useState(null);
    const [highlightedSentence, setHighlightedSentence] = useState('');
    const [confirmationPopupData, setConfirmationPopupData] = useState(null);
    
    

    const getTemperatureClass = (temp) => {
        if (temp === null || temp === undefined || typeof temp !== 'number') {
            return styles.tempRange2; 
        }
        
        if (temp >= 21 && temp <= 40) 
            return styles.tempRange2;
        if (temp >= 41 && temp <= 60) 
            return styles.tempRange3;
        if (temp >= 61 && temp <= 80) 
            return styles.tempRange4;
        if (temp >= 81 && temp <= 100) 
            return styles.tempRange5;

        return styles.tempRange1; 
    };

    useEffect(() => {
        let interval;

        if (isAlternativeLoading) {
            interval = setInterval(() => {
                setLoadingDots(prev => (prev.length < 3 ? prev + '.' : ''));
            }, 500);
        } else {
            setLoadingDots('');
        }
        
        return () => clearInterval(interval);
    }, [isAlternativeLoading]);

    const fetchTemperature = async (message) => {
        const TEMP_API_URL = ''; 

        try {
            if (TEMP_API_URL === '') {
                throw new Error("API URL이 설정되지 않았습니다. 더미 온도를 사용합니다.");
            }
        
            const response = await axios.post(TEMP_API_URL, { message: message });

            if (response.status === 200 && response.data && typeof response.data.new_temperature === 'number') {
                setTemperature(response.data.new_temperature);
            } else {
                console.warn('온도 업데이트 API 응답이 올바르지 않습니다.', response.data);
            }

        } catch (error) {
            console.error('온도 업데이트 API 호출 중 오류 발생:', error.msg || error);
        }
    };

    // 메시지 즉시 전송 및 후속 처리 (실제 전송과 필드 초기화 담당)
    const handleImmediateSend = () => {
        const messageToSend = inputMsg.trim(); 
        
        if (!messageToSend) 
            return;

        sendMessage(messageToSend);
        fetchTemperature(messageToSend); 
        
        setInputMsg(''); 
        setConfirmationPopupData(null);
    };

    // '무시' 버튼 핸들러
    const handleSendIgnore = () => {
        handleImmediateSend(); 
    };

    // '수정' 버튼 핸들러 
    const handleApplyCorrectionFromPopup = () => {
        if (isNew && confirmationPopupData?.polite?.refined) { 
            setInputMsg(confirmationPopupData.polite.refined);
            setSkipNextCheck(true);
        } else if (!isNew && inputMsg) {
             setInputMsg(inputMsg);
             setSkipNextCheck(true);
        }
        setConfirmationPopupData(null);
    };

    const triggerFeedback = () => {
        setShowTemperatureFeedback(true);
        setTimeout(() => setShowTemperatureFeedback(false), 2000); 
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const message = inputMsg.trim(); 
    
        if (message && isConnected) {
            if (skipNextCheck) {
                console.log('[Submit DEBUG] ===> 수정된 문장 (검사 없이) 즉시 전송');
                
                sendMessage(message);
                fetchTemperature(message);
                setInputMsg(''); 
                
                setSkipNextCheck(false); 
                
            } else {
                console.log('[Submit DEBUG] ===> 팝업 로직 진입 (handleEmotionalCheck 호출)');
                setIsNew(false);
                handleEmotionalCheck();
            }
        }
    };

    // 맞춤법 검사 버튼 핸들러
    const handleSpellCheck = async () => {
        if (inputMsg.trim()) {
            try{
            const response = await axios.post('http://172.16.11.30:5000/sentence_check', {sentence: inputMsg});

            if (response.status === 200 && response.data) {
                const result = response.data;

                setSentenceWrong(true);

                // 상태 저장
                setSpellCheckResult(result);

                // 오류 하이라이트 함수 호출
                setHighlightedSentence(highlightErrors(result));
            } else if (response.status === 200 && response.error) {
                setSentenceWrong(false)
                setSpellCheckResult(inputMsg);

                setHighlightedSentence();
                return;
            }
        } catch(error){
            console.error('맞춤범 검사 중 오류 발생 : ', error);
            alert('맞춤범 검사 API 호출에 실패했습니다.');
        }
        } else {
            alert('입력된 내용이 없습니다.');
        }
    };

    const handleEmotionalCheck = async () => {
        if (inputMsg.trim()) {
            try {
                // API 호출 시 temperature 값을 degree 파라미터로 전달
                const response = await axios.post('http://172.16.11.30:5000/emotional_analysis', {sentence: inputMsg, degree: temperature});

                console.log('[API DEBUG] API 응답 상태:', response.status); 
                console.log('[API DEBUG] API 응답 데이터:', response.data);
                

                if (response.status === 200 && response.data){
                    const result = response.data;

                    let currentTemp = result.current_temperature;
                    const finalEmotion = result.final_emotion;
                    
                    let num = 0;
                                
                    switch (finalEmotion) {
                        case '긍정':
                            num = -5; 
                            break;
                        case '비꼼&반어':
                            num = 5; 
                            break;
                        case '짜증':
                            num = 8; 
                            break;
                        case '분노':
                            num = 10; 
                            break;
                        default:
                            num = 0;
                            break;
                    }

                    setAnalysisTemp(num);
                    
                    if(num < 0){
                        triggerFeedback();
                    }

                    if (finalEmotion === '긍정')
                        setTemperature(temperature-5 < 0 ? 0 : temperature-5);
                   
                    currentTemp = Math.max(0, Math.min(100, currentTemp));

                    if (currentTemp >= 41) {
                        const finalPopupData = {
                            polite: { 
                                original: inputMsg,
                                refined: inputMsg 
                            },
                            current_temperature: currentTemp, 
                            final_emotion: finalEmotion,
                            suggestion: result.suggestion || '문장을 다듬어 보는 것은 어떨까요?'
                        };
        
                        setConfirmationPopupData(finalPopupData);
                    
                    } else {
                        // 41도 이하 (안전): 팝업 없이 즉시 전송
                        console.log(`[API DEBUG] 온도 ${currentTemp}°C. 임계치(41°C) 이하이므로 즉시 전송합니다.`);

                        if (num > 0) {
                            triggerFeedback();
                        }

                        const message = inputMsg.trim();

                        // 즉시 전송 로직
                        sendMessage(message);
                        fetchTemperature(message);
                        setInputMsg('');
                        setConfirmationPopupData(null); 
                    } 
                }
            } catch (error) {
                console.error('문장 온도 측정 중 오류 발생 : ', error);
                alert('문장 온도 측정 API 호출에 실패 했습니다.');
            }
        } else{
            alert('입력된 내용이 없습니다.')
        }
    }

    const alternativeCheck = async () => {
        if (!inputMsg.trim()) return null;
    
        setIsAlternativeLoading(true);
    
        try {
            const response = await axios.post('http://172.16.11.30:5000/alternative_sentences', { 
                sentence: inputMsg 
            });

            if (response.status === 200 && response.data) {
                const result = response.data;

                const newPopupData = {
                    polite: {
                        refined: result.refined 
                    },
                    current_temperature: 0,
                    final_emotion: '대체 문장 제안',
                    suggestion: '이 문장으로 대체하시겠습니까?'
                };

                // newPopupData를 반환하여 호출한 곳에서 상태 업데이트를 할 수 있도록 함
                return newPopupData; 
            }
            // 응답은 받았지만 데이터가 없으면 null 반환
            return null;
        } catch (error) {
            console.error('대체 문장 API 호출 오류:', error);
            alert('대체 문장 생성에 실패했습니다. 서버 상태를 확인해 주세요.');
            return null;
        } finally {
            setIsAlternativeLoading(false);
        }
    };

    // 맞춤법 오류를 <span> 태그로 감싸 하이라이트하는 함수
    const highlightErrors = (result) => {
        let highlighted = result.sentence; 
        let errorPositions = result.error_word_position; 

        if (!errorPositions || errorPositions.length === 0) {
            return highlighted; 
        }

        // 문자열 배열을 숫자 배열 [start, end]로 파싱 및 변환
        const parsedPositions = errorPositions
            .map(posStr => {
                const match = posStr.match(/\[(\d+),\s*(\d+)\]/);
                
                if (match && match.length === 3) {
                    const start = parseInt(match[1], 10);
                    const end = parseInt(match[2], 10);
                    
                    if (!isNaN(start) && !isNaN(end)) {
                        return [start, end];
                    }
                }
                return null; 
            })
            .filter(pos => pos !== null)
            // 내림차순으로 정렬하여 (큰 인덱스부터) 문자열 치환 시 인덱스 불일치를 방지합니다.
            .sort((a, b) => b[0] - a[0]); 

        // 내림차순으로 정렬된 배열을 순회하며 문자열 대체
        for (const [start, end] of parsedPositions) { 
            
            // 유효성 검사
            if (start < 0 || end > highlighted.length || start >= end) {
                console.warn(`Skipping invalid index: [${start}, ${end}] for sentence length ${highlighted.length}`);
                continue;
            }

            const errorSegment = highlighted.substring(start, end);
            
            const highlightTag = `<span class="error-highlight">${errorSegment}</span>`;

            const before = highlighted.substring(0, start);
            const after = highlighted.substring(end);

            // 업데이트된 문자열로 highlighted 변수를 재할당합니다.
            highlighted = before + highlightTag + after;
        }

        return highlighted;
    };

    // 맞춤법 적용 버튼 클릭 핸들러
    const handleApplyCorrection = () => {
        if (spellCheckResult && spellCheckResult.sentence) {
            setInputMsg(spellCheckResult.sentence);
        } 
        
        setSpellCheckResult(null); 
        setHighlightedSentence('');
        setSentenceWrong(false);
    };

    // 팝업 닫기 핸들러
    const handleClosePopup = () => {
        setSpellCheckResult(null);
        setHighlightedSentence('');
    };

    return (
        <>
            <form onSubmit={handleSubmit} className={styles.inputForm}>
                <div className={`${styles.temperatureDisplay} ${getTemperatureClass(temperature)}`}>
                    {temperature}°C      
                    {
                        showTemperatureFeedback && (
                            <div className={`${styles.nowTemperature} ${analysisTemp > 0 ? styles.plus : analysisTemp < 0 ? styles.minus : ''}`}>
                                {analysisTemp > 0 ? `+${analysisTemp}` : analysisTemp}
                            </div>          
                        )
                    }
                </div>

                <input
                    type="text"
                    value={inputMsg}
                    onChange={(e) => {setInputMsg(e.target.value);
                        setSkipNextCheck(false);
                    }}
                    placeholder={isConnected ? "메시지를 입력하세요..." : "연결 중입니다..."}
                    disabled={!isConnected}
                    /> 

                <img
                    src={sendButton}
                    className={styles.sendButton}
                    onClick={handleSubmit}
                    alt='전송버튼'
                    />

                <button 
                    type="button" 
                    onClick={handleSpellCheck}
                    className={styles.spellCheckButton}
                    disabled={!isConnected}
                    >
                    <img
                        className={styles.spellCheckIcon}
                        src={spellCheckIcon}
                        alt="맞춤법 검사"
                    />
                </button>
            </form>

            
            {spellCheckResult && (
                <div className={styles.spellCheckPopupOverlay}>
                    <div className={styles.spellCheckPopup}>
                        <div className={styles.closeButton} onClick={handleClosePopup}>
                            &times;
                        </div>
                        
                        <p className={styles.popupTitle}>맞춤법 검사 결과</p>
                        {
                            sentenceWrong 
                                ? (
                                    <div className={styles.highlightedText}>
                                        {inputMsg}
                                    </div>
                                )
                                : (
                                    <div 
                                        className={styles.highlightedText}
                                        dangerouslySetInnerHTML={{ __html: highlightedSentence }} 
                                    />
                                    )
                        }
                        
                        <div className={styles.correctionDetails}>
                            {
                                sentenceWrong
                                    ? (
                                        <p>맞춤법 검사 결과 틀린 단어는 없습니다</p>
                                    )
                                    : (
                                        <p>수정 전: {inputMsg}</p>
                                    )
                            }
                            
                        </div>
                        
                        <button 
                            onClick={handleApplyCorrection} 
                            className={styles.applyCorrectionButton}
                        >
                            맞춤법 적용하기
                        </button>
                    </div>
                </div>
            )}

            {confirmationPopupData && (
                <div 
                    className={styles.confirmationPopupOverlay}
                    onClick={() => setConfirmationPopupData(null)}
                    >
                    
                    <div 
                        className={`${styles.confirmationPopup} ${getTemperatureClass(confirmationPopupData?.current_temperature)}`} 
                        onClick={(e) => e.stopPropagation()}
                        >
                        
                        <p className={`${styles.popupTitle} ${getTemperatureClass(confirmationPopupData?.current_temperature)}`}>
                            {confirmationPopupData.final_emotion} 
                            {confirmationPopupData.current_temperature !== 0 && (
                                ` (${confirmationPopupData.current_temperature}°C)`
                            )}
                        </p>
                        
                        <p className={styles.popupSuggestion}>
                            {confirmationPopupData.suggestion}
                        </p>

                        <div className={styles.correctionArea}>
                            {
                                isNew
                                    ? (
                                        <p className={styles.refinedSentence}> 
                                            {confirmationPopupData.polite.refined} 
                                            {isAlternativeLoading && <span className={styles.loadingDots}>{loadingDots}</span>}
                                        </p>
                                    )
                                    : (
                                        <button 
                                            onClick={async (e) => {
                                                e.stopPropagation(); 
                                                setAcceptButtonDisabled(true);
                                                const newPopupData = await alternativeCheck();

                                                if (newPopupData) {
                                                    setConfirmationPopupData(newPopupData);
                                                    setIsNew(true);
                                                }

                                                setAcceptButtonDisabled(false);
                                            }}
                                            className={styles.alternativeCheckButton}
                                            disabled={isAlternativeLoading}
                                        >
                                            {isAlternativeLoading ? `생성 중${loadingDots}` : '대체 문장 생성'}
                                        </button>
                                        
                                    )
                            }
                        </div>

                        <div className={styles.popupButtons}>

                            {
                                isNew && (
                                    <button
                                        onClick={() => {
                                            const text = confirmationPopupData.polite.refined;

                                            sendMessage(text);
                                            fetchTemperature(text);
                                            setInputMsg(''); 
                                            
                                            setSkipNextCheck(false);
                                            setConfirmationPopupData(null) 
                                        }}
                                        className={styles.popupSendButton}
                                        >
                                        전송
                                    </button>
                                )
                            }
                            
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleApplyCorrectionFromPopup();
                                    setAnalysisTemp(0);
                                }} 
                                className={styles.popupCorrectionButton}
                                disabled={acceptButtonDisabled || !isNew} 
                                >
                                수정
                            </button>

                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleSendIgnore();

                                    setTemperature(temperature+analysisTemp < 0 ? 0 : temperature+analysisTemp > 100 ? 100 : temperature+analysisTemp);

                                    if (analysisTemp > 0) {
                                        triggerFeedback();
                                    }
                                }} 
                                className={styles.popupIgnoreButton}
                                >
                                무시
                            </button>

                        </div>
                    </div>
                </div>
            )}
        </>
    ); 
}