// src/components/TimeDisplay.jsx

import { useState, useEffect } from 'react';
import styles from '../Chat.module.css';

const formatTime = (date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? '오후' : '오전';
    
    // 12시간제로 변환 (0시는 12시로 표시)
    hours = hours % 12;
    hours = hours ? hours : 12; 
    
    // 분이 한 자리 수일 경우 앞에 0을 추가
    const minutesFormatted = minutes < 10 ? '0' + minutes : minutes;
    
    return `${ampm} ${hours}:${minutesFormatted}`;
};

function TimeDisplay() {
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        // 1분(60000ms)마다 시간을 업데이트하는 타이머 설정
        const timerId = setInterval(() => {
            setCurrentTime(new Date());
        }, 60000); // 1분

        // 컴포넌트 언마운트 시 타이머 정리
        return () => {
            clearInterval(timerId);
        };
    }, []); // 첫 렌더링 시에만 실행

    return (
        <div className={styles.timeDisplay}>
            {formatTime(currentTime)}
        </div>
    );
}

export default TimeDisplay;