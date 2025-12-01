import { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';
import styles from '../Chat.module.css';

function MessageList({ messages, nickname }) {
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    return (
        <ul className={styles.messageList}>
            {
                messages.map((msg, index) => (
                        msg?.isSystem
                            ? (
                                <li key={index} className={styles.systemMessage}> ---{msg?.message}--- </li>
                            )
                            : (
                                <ChatMessage key={index} message={msg} nickname={nickname} />
                            )
                ))
            }

            <li ref={messagesEndRef} style={{height: 0}}/>
        </ul>
    );
}

export default MessageList;