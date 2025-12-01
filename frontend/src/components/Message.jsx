// src/components/Message.jsx

import React from 'react';
import styles from '../Chat.module.css';

// message 객체와 현재 사용자의 닉네임을 props로 받습니다.
function Message({ msg, nickname }) {

    // 메시지 타입 분류 (시스템, 내 메시지, 상대방 메시지)
    const isSystem = msg.isSystem;
    const isMyMessage = !isSystem && msg.name === nickname;
    const messageClass = isSystem
        ? styles.systemMessage
        : (isMyMessage ? styles.myMessage : styles.otherMessage);

    return (
        <li className={`${styles.messageItem} ${messageClass}`}>
            <div className={styles.messageContent}>
                {/* 시스템 메시지가 아니면 발신자를 표시합니다. */}
                {!isSystem && !isMyMessage && (
                    <span className={styles.messageSender}>{msg.name}</span>
                )}

                <div className={styles.messageBubble}>
                    {msg.message}
                </div>
            </div>
        </li>
    );
}

export default Message;