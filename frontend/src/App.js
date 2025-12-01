import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Chat from './Chat';
import APIManager from './components/APIManager';
import UserProfiles from './components/UserProfiles';
import NavBar from './components/NavBar';
import styles from './Chat.module.css';
import TimeDisplay from './components/TimeDisplay';
import Test from './components/Test';

function App() {
  return (
    <Router>
      <div className={styles.AppContainer}>
        {/* 1. 시계를 포함한 고정된 상단 헤더 */}
        <div className={styles.globalHeader}>
          <TimeDisplay />
        </div>

        {/* 2. 라우트 콘텐츠 영역: 헤더와 NavBar 사이의 공간을 정확히 차지 */}
        <main className={styles.contentAreaOffset}>
          <Routes>
            <Route path="/" element={<UserProfiles />} />
            <Route path="/chat" element={<Test />} />
            <Route path="/settings" element={<APIManager />} />
          </Routes>
        </main>

        <NavBar />
      </div>
    </Router>
  );
}

export default App;