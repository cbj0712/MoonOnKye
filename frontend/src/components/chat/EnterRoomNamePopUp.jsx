import styles from '../../Chat.module.css';
import { useState } from 'react';

export default function EnterRoomNamePopUp({ setRoomName }) {
    const [roomNameInput, setRoomNameInput] = useState('');

    const handleRoomSubmit  = (e) => {
        e.preventDefault();

        const value = roomNameInput.trim();

        if (!value) {
            return;
        }

        setRoomName(value);
    }

    return (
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
    );
}