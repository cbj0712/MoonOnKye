import styles from '../Chat.module.css';
 import { FiSearch } from 'react-icons/fi'; 

function UserProfiles() {
    return (
        <div className={styles.apiManagerContainer}>

            <aside className={styles.apiSidebar}>
                <h1 className={styles.apiTitle}>사용자 프로필</h1>

                <div className={styles.searchContainer}>
            
                    {/* 돋보기 아이콘과 Input을 .searchBox 안에 함께 배치 */}
                    <div className={styles.searchBox}>
                        <FiSearch className={styles.searchIcon} />
                        
                        <input
                            type="text"
                            placeholder="이름 검색"
                            // 인라인 스타일은 모두 Chat.module.css로 이동합니다.
                            className={styles.searchInput} 
                        />
                    </div>
            
                </div>

                <div
                    className={`${styles.sidebarItem} ${styles.activeSidebarItem}`} 
                    style={{ display: 'flex', alignItems: 'center', fontWeight: 'normal' }}
                >
                    {/* 프로필 이미지 */}
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', marginRight: '10px', backgroundColor: '#333' }}></div>
                    <div>
                        <div style={{ fontWeight: 'bold' }}>홍길동</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>호부호형 하고싶어</div>
                    </div>
                </div>

                

            </aside>

            {/* 오른쪽 메인 콘텐츠: 대화방 (혹은 메시지) 영역 */}
            <main className={styles.apiContent}>
                <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '30px' }}>
                    {/* 프로필 이미지 */}
                    <div style={{ width: '50px', height: '50px', borderRadius: '50%', marginRight: '15px', backgroundColor: '#333' }}></div>
                    <div>
                        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>형</div>
                        <div style={{ fontSize: '14px', color: '#333' }}>더이상 나를 너의 형이라 부르지 마라</div>
                    </div>
                    <div style={{ marginLeft: 'auto', fontSize: '12px', color: '#999' }}>어제</div>
                </div>

                {/* 두 번째 대화 항목 */}
                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <div style={{ width: '50px', height: '50px', borderRadius: '50%', marginRight: '15px', backgroundColor: '#333' }}></div>
                    <div>
                        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>아버지</div>
                        <div style={{ fontSize: '14px', color: '#333' }}>나를 아버지라 부르지 마라</div>
                    </div>
                    <div style={{ marginLeft: 'auto', fontSize: '12px', color: '#999' }}>2025-11-05</div>
                </div>
            </main>
        </div>
    );
}

export default UserProfiles;