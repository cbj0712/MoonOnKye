// src/components/APIManager.jsx

import React, { useState } from 'react';
import styles from '../Chat.module.css';

function APIManager() {
    const [activeTab, setActiveTab] = useState('input');

    // 탭에 따라 내용을 렌더링하는 함수
    const renderContent = () => {
        switch (activeTab) {
            case 'input':
                return (
                    <>
                        <h2>API 키 입력</h2>
                        <label htmlFor="apiKey">API 키</label>
                        <input id="apiKey" type="text" style={{ width: '100%', padding: '10px', marginTop: '5px', marginBottom: '15px', border: '1px solid #ddd', boxSizing: 'border-box' }} />
                        <button style={{ float: 'right', padding: '8px 15px', backgroundColor: '#333', color: 'white', border: 'none', cursor: 'pointer' }}>적용</button>
                        <p className={styles.apiDescriptionText}>
                            ※ 타인에게 API 키가 노출되지 않도록 주의하세요.
                        </p>
                        <p className={styles.apiDescriptionTextSecondary}>
                            채팅 도우미 등 AI 기능을 활용하기 위해선 API 키 발급이 필수입니다. <span style={{ color: '#007bff', cursor: 'pointer' }}>▶ 도움말 보기</span>
                        </p>
                    </>
                );
            case 'delete':
                return (
                    <>
                        <h2>API 키 삭제</h2>
                        <p style={{ color: 'red', fontWeight: 'bold' }}>주의! API 키를 삭제하시면 이후 새로운 키를 추가하실 때까지 AI 기능을 이용할 수 없습니다.</p>
                        <button style={{ padding: '8px 15px', backgroundColor: '#FF6347', color: 'white', border: 'none', cursor: 'pointer' }}>삭제</button>
                    </>
                );
            default:
                return null;
        }
    };

    return (
        // 최상위 컨테이너
        <div className={styles.apiManagerContainer}>

            <aside className={styles.apiSidebar}>
                {/* 타이틀과 구분선을 aside 태그 안으로 이동 */}
                <h1 className={styles.apiTitle}>API 관리</h1>
                <hr className={styles.sidebarDivider} />
                {/* 메뉴 항목 */}
                <div
                    className={`${styles.sidebarItem} ${activeTab === 'input' ? styles.activeSidebarItem : ''}`}
                    onClick={() => setActiveTab('input')}
                >
                    API 키 입력
                </div>
                <div
                    className={`${styles.sidebarItem} ${activeTab === 'delete' ? styles.activeSidebarItem : ''}`}
                    onClick={() => setActiveTab('delete')}
                >
                    API 키 삭제
                </div>
            </aside>
            
            {/* 2. 오른쪽 본문 영역 */}
            <main className={styles.apiContent}>
                {renderContent()}
            </main>
            
        </div>
    );
}

export default APIManager;