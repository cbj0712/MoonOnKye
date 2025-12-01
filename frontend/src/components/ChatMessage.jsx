import styles from '../Chat.module.css'; 

const formatTime = (isoString) => {
    if (!isoString) {
        //  데이터가 없으면 로그를 남깁니다.
        return ''; 
    }
    
    const date = new Date(isoString);
    
    if (isNaN(date.getTime())) {
        return '시간 오류'; 
    }
    
    const formattedTime = date.toLocaleTimeString('ko-KR', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
    });
        
    return formattedTime;
};

function ChatMessage({ message, nickname }) {
    const { text, time, sender } = message;

    if (!text || text.trim().length === 0) {
        return null; 
    }

    const isUser = sender === nickname; 

    const messageClass = isUser ? styles.myMessage : styles.otherMessage;
    const timeClass = isUser ? styles.myMessageTime : styles.otherMessageTime;
    return (
        <>
            <li className={`${styles.messageItem} ${messageClass}`}>
                <div className={styles.messageContent}>
                
                    {!isUser && (
                        <p className={styles.senderNickname}>
                            {sender}
                        </p>
                    )}
                    
                    <span className={styles.messageBubble}>
                        {text}
                    </span>

                    <span className={`${styles.messageTime} ${timeClass}`}>
                        {formatTime(time)}
                    </span>
                </div>
            </li>
        </>
    );
}

export default ChatMessage;