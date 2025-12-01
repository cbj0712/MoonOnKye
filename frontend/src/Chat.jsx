import useSocket from './hooks/useSocket';
import MessageList from './components/MessageList';
import MessageInput from './components/MessageInput';
import styles from './Chat.module.css';
import { useState } from 'react';

function Chat() {
    const [roomName, setRoomName] = useState('');
    const [nickname, setNickName] = useState('');

    const [nickNameInput, setNickNameInput] = useState('');
    const [roomNameInput, setRoomNameInput] = useState('');

    const { isConnected, messages, sendMessage} = useSocket(roomName, nickname, Boolean(roomName && nickname));

    const handleRoomSubmit  = (e) => {
        e.preventDefault();

        const value = roomNameInput.trim();

        if (!value) {
            return;
        }

        setRoomName(value);
    }

    const handleNickSubmit = (e) => {
        e.preventDefault();

        const value = nickNameInput.trim();

        if (!value) {
            return;
        }

        setNickName(value);
    }

    return (
        <div className={styles.chatWrapper}>
            <div className={styles.mainChatArea}>
                {
                    roomName?.trim() && nickname?.trim() && (
                        <>
                            <MessageList messages={messages} nickname={nickname} />

                            <MessageInput
                                sendMessage={sendMessage}
                                isConnected={isConnected}
                            />
                        </>
                    )
                }

                {
                    !roomName?.trim() && (
                        <form onSubmit={handleRoomSubmit} className={styles.infoInputForm}>
                            <p> 입장하실 채팅방 이름을 입력하세요 (예시: 자유대화방) </p>
                            <input 
                                type='text' 
                                placeholder='입장을 원하는 채팅방 이름을 입력하세요' 
                                value={roomNameInput} 
                                onChange={(e) => setRoomNameInput(e.target.value)}
                            />
                            <button type='submit' disabled={!roomNameInput.trim()}> 입력 </button>
                        </form>
                    )
                }

                {
                    Boolean(roomName?.trim()) && !nickname?.trim() && (
                        <form onSubmit={handleNickSubmit} className={styles.infoInputForm}>
                            <p> 사용하실 닉네임을 입력하세요 (예시: 사용자) </p>
                            <input 
                                type='text' 
                                placeholder='사용하실 닉네임을 입력하세요' 
                                value={nickNameInput} 
                                onChange={(e) => setNickNameInput(e.target.value)}
                            />
                            <button type='submit' disabled={!nickNameInput.trim()}> 입력 </button>
                        </form>
                    )
                }


                
            </div>
        </div>
    );
}

export default Chat;