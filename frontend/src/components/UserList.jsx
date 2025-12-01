// src/components/UserList.jsx

import styles from '../Chat.module.css';

function UserList({ userList, roomName }) {
    return (
        <aside className={styles.userListContainer}>
            <div className={styles.userListHeader}>
                <h2>{roomName || '방 이름 없음'}</h2>
                <p>참여자: {userList.length}명</p>
            </div>
            <ul className={styles.userList}>
                {/* userList 배열을 반복하여 사용자 이름을 표시합니다. */}
                {userList.map((user, index) => (
                    <li key={index} className={styles.userItem}>
                        {user}
                    </li>
                ))}
            </ul>
        </aside>
    );
}

export default UserList;