import React, { useEffect, useState } from 'react';
import ClubManagement from './ClubManagement';
import ActivityManagement from './ActivityManagement';
import ReviewStatus from './ReviewStatus';

function generateUserID() {
  if (window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }
  return 'u_' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
}

export default function App() {
  const [activeSection, setActiveSection] = useState('club'); // club, activity, feedback, review
  const [userInfo, setUserInfo] = useState(() => {
    try {
      const saved = localStorage.getItem('ars_user_info');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      userID: generateUserID(),
      name: '',
      class: '',
      isAdmin: false
    };
  });

  useEffect(() => {
    localStorage.setItem('ars_user_info', JSON.stringify(userInfo));
  }, [userInfo]);

  const isAdmin =
    userInfo.name === '测试员' ||
    userInfo.name === '李昌轩' ||
    userInfo.isAdmin;

  const handleBasicChange = (field, value) => {
    setUserInfo((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="app-root">
      <header className="app-header">
        <div>
          <h1>活动报名系统</h1>
          <p>社团事宜 | 活动事宜 | 审核状态</p>
        </div>
        <div className="header-right">
          <div className="user-form">
            <input
              placeholder="姓名"
              value={userInfo.name}
              onChange={(e) => handleBasicChange('name', e.target.value)}
            />
            <input
              placeholder="班级"
              value={userInfo.class}
              onChange={(e) => handleBasicChange('class', e.target.value)}
            />
          </div>
          <div className="user-meta">
            <span>ID: {userInfo.userID}</span>
            <button
              className="review-button"
              onClick={() => setActiveSection('review')}
            >
              审核状态
            </button>
          </div>
        </div>
      </header>

      <nav className="app-nav">
        <button
          className={activeSection === 'club' ? 'active' : ''}
          onClick={() => setActiveSection('club')}
        >
          社团事宜
        </button>
        <button
          className={activeSection === 'activity' ? 'active' : ''}
          onClick={() => setActiveSection('activity')}
        >
          活动事宜
        </button>
        <button
          className={activeSection === 'feedback' ? 'active' : ''}
          onClick={() => setActiveSection('feedback')}
        >
          意见反馈
        </button>
      </nav>

      <main className="app-main">
        {activeSection === 'club' && (
          <ClubManagement
            userInfo={userInfo}
            onBack={() => setActiveSection('club')}
          />
        )}
        {activeSection === 'activity' && (
          <ActivityManagement
            userInfo={userInfo}
            onBack={() => setActiveSection('activity')}
          />
        )}
        {activeSection === 'feedback' && (
          <div className="card">
            <h2>意见反馈（占位）</h2>
            <p>这里可以后续扩展为实名或匿名反馈模块。</p>
          </div>
        )}
        {activeSection === 'review' && (
          <ReviewStatus
            userInfo={userInfo}
            isAdmin={isAdmin}
            onBack={() => setActiveSection('club')}
          />
        )}
      </main>
    </div>
  );
}


