import { useEffect, useRef } from 'react';
import styles from '../../Chat.module.css';

export default function ChatList({messages, nickname}) {
    const chatRef = useRef(null);

    const scrollToBottom = () => {
        const el = chatRef.current;
        
        if (!el) 
            return;
        el.scrollTop = el.scrollHeight;
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    return (
        <div ref={chatRef} className={styles.chatArea}>
            <ul>
                {
                    messages.map((msg, index) => (
                        msg?.isSystem
                            ? (<li key={index} className={styles.systemChat}> ---{msg?.message}--- </li>)
                            : (<li key={index} className={`${styles.userChat} ${msg?.sender !== nickname ? styles.otherUserChat : styles.myChat}`}>
                                <div>
                                    {
                                        msg?.sender !== nickname && (
                                            <p className={styles.senderName}>
                                                {
                                                msg?.sender
                                                } 
                                            </p>
                                        )
                                    }
                                    <p className={styles.senderBubble}>{msg?.text} </p>
                                    <p className={styles.sendTime}>
                                        {
                                            new Date(msg?.time).toLocaleTimeString('ko-KR', { 
                                                hour: 'numeric', 
                                                minute: '2-digit', 
                                                hour12: true, 
                                            })
                                        } 
                                    </p>
                                </div>
                            </li>)
                    ))
                }
            </ul>
        </div>
    );
}