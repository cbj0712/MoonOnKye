import styles from '../../Chat.module.css';
import { useState } from 'react';

export default function EnterRoomNickNamePopUp({setNickName}) {
    const [nickNameInput, setNickNameInput] = useState('');

    const handleNickSubmit = (e) => {
        e.preventDefault();

        const value = nickNameInput.trim();

        if (!value) {
            return;
        }

        setNickName(value);
    }

    return (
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
    );  
}