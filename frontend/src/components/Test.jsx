import axios from 'axios';
import { useState, useEffect } from 'react';
import useSocket from '../hooks/useSocket';
import ChatList from './chat/ChatList';
import ChatInput from './chat/ChatInput';
import ChatPopUp from './chat/ChatPopup';
import SentenceCheckPopUp from './chat/SentenceCheckPopUp';
import EnterRoomNamePopUp from './chat/EnterRoomNamePopUp';
import EnterRoomNickNamePopUp from './chat/EnterRoomNickNamePopUp';
import styles from '../Chat.module.css';

export default function Test() {
    const API_RESPONSE_URL = "http://192.168.225.48:5000/";

    const [isAPIConnected, setIsAPIconnected] = useState(false);
    const [isCheckEmotion, setIsCheckEmotion] = useState(false);
    const [roomDegree, setRoomDegree] = useState(30);
    const [emotionalAnalysisResult, setEmotionalAnalysisResult] = useState({emotion: '', degree: ''});
    const [alternativeSentences, setAlternativeSentences] = useState('');
    const [userInputMessage, setUserInputMessage] = useState('');
    const [isError, setIsError] = useState({type: '', message: ''});
    const [isShowPopUp, setIsShowPopUp] = useState(false);
    const [isSentenceCheck, setIsSentenceCheck] = useState(false);
    const [sentenceCheckResult, setSentenceCheckResult] = useState({sentence: '', position: ''});
    const [nickname, setNickName] = useState('');
    const [roomName, setRoomName] = useState('');
    const [changeDegree, setChangeDegree] = useState(0);
    const [showTemperatureFeedback, setShowTemperatureFeedback] = useState(false);

    const triggerFeedback = () => {
        setShowTemperatureFeedback(true);
        setTimeout(() => setShowTemperatureFeedback(false), 1500); 
    };


    const { isConnected, messages, sendMessage } = useSocket(roomName, nickname, Boolean(roomName && nickname));

    useEffect(() => {
        const checkAPIConnection = async () => {
            try {
                const response = await axios.get(API_RESPONSE_URL);

                if (response.status === 200) {
                    setIsAPIconnected(true);
                }
            } catch (e) {
                setIsError({type: 'SERVER ERROR', message: `[SYSTEM] API 서버와 연결을 실패했습니다: ${e}`});
            }
        };

        checkAPIConnection();        
    }, []);
    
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

    return (
        <>
            {
                !roomName?.trim() && (
                    <EnterRoomNamePopUp setRoomName={setRoomName}/>
                )
            }
            {
                Boolean(roomName?.trim()) && !nickname?.trim() && (
                    <EnterRoomNickNamePopUp setNickName={setNickName} />     
                )
            }
            {
                roomName?.trim() && nickname?.trim() && (
                    <>
                        <ChatList messages={messages} nickname={nickname}/>
                        <ChatInput 
                            state={{
                                roomDegree,
                                isAPIConnected,
                                isCheckEmotion,
                                userInputMessage,
                                isConnected,
                                isSentenceCheck,
                                changeDegree,
                                showTemperatureFeedback
                            }}
                            setters={{
                                setIsError,
                                setIsShowPopUp,
                                setEmotionalAnalysisResult,
                                setRoomDegree,
                                setIsCheckEmotion,
                                setUserInputMessage,
                                setIsSentenceCheck,
                                getTemperatureClass,
                                setSentenceCheckResult,
                                setChangeDegree,
                            }}
                            actions={{ sendMessage, triggerFeedback }}
                            API={{ API_RESPONSE_URL }}
                        />
                        {
                            isShowPopUp && (
                                <ChatPopUp 
                                    state={{
                                        emotionalAnalysisResult,
                                        userInputMessage,
                                        alternativeSentences,
                                        roomDegree
                                    }}
                                    setters={{
                                        setUserInputMessage,
                                        setAlternativeSentences,
                                        setIsError,
                                        setRoomDegree,
                                        setEmotionalAnalysisResult,
                                        setIsCheckEmotion,
                                        setIsShowPopUp,
                                        getTemperatureClass,
                                        setChangeDegree,
                                    }}
                                    actions={{ sendMessage, triggerFeedback }}
                                    API={{ API_RESPONSE_URL }}
                                />
                            )
                        }
                        {
                            isSentenceCheck && (
                                <SentenceCheckPopUp sentenceCheckResult={sentenceCheckResult} setUserInputMessage={setUserInputMessage} setIsSentenceCheck={setIsSentenceCheck}/>
                            )
                        }
                    </>
                )
            }
        </>
    );
}