import React, { useState, useEffect } from 'react';
import api from './api';
import './App.css';

export default function ReviewStatus({ userInfo, isAdmin, onBack }) {
  const [activeTab, setActiveTab] = useState('club'); // club, activity, registration
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // 用户审核状态
  const [clubStatus, setClubStatus] = useState(null);
  const [activityStatus, setActivityStatus] = useState([]);
  const [registrationStatus, setRegistrationStatus] = useState([]);
  
  // 管理员审核列表
  const [clubApplications, setClubApplications] = useState([]);
  const [activityApplications, setActivityApplications] = useState([]);
  const [activityRegistrations, setActivityRegistrations] = useState([]);

  useEffect(() => {
    loadUserStatus();
    if (isAdmin) {
      loadAdminReviews();
    }
  }, [isAdmin, activeTab]);

  const loadUserStatus = async () => {
    if (!userInfo?.userID) return;
    
    try {
      // 加载社团审核状态
      const clubData = await api.club.getUserClub(userInfo.userID);
      setClubStatus(clubData);
      
      // 加载活动审核状态
      const activityData = await api.activity.getUserApplications(userInfo.userID);
      setActivityStatus(activityData);
      
      // 加载活动报名状态
      const registrationData = await api.activity.getUserRegistrations(userInfo.userID);
      setRegistrationStatus(registrationData);
    } catch (error) {
      console.error('加载审核状态失败:', error);
    }
  };

  const loadAdminReviews = async () => {
    try {
      if (activeTab === 'club') {
        const data = await api.request(`/api/admin/club-applications?userName=${encodeURIComponent(userInfo.name)}`);
        setClubApplications(data);
      } else if (activeTab === 'activity') {
        const data = await api.request(`/api/admin/activity-applications?userName=${encodeURIComponent(userInfo.name)}`);
        setActivityApplications(data);
      } else if (activeTab === 'registration') {
        const data = await api.request(`/api/admin/activity-registrations?userName=${encodeURIComponent(userInfo.name)}`);
        setActivityRegistrations(data);
      }
    } catch (error) {
      console.error('加载审核列表失败:', error);
    }
  };

  const handleReview = async (type, id, action, reason = '') => {
    setLoading(true);
    setMessage('');
    
    try {
      if (type === 'club') {
        await api.request(`/api/admin/club-applications/${id}/review?userName=${encodeURIComponent(userInfo.name)}`, {
          method: 'POST',
          body: JSON.stringify({ action, reason }),
        });
      } else if (type === 'activity') {
        await api.request(`/api/admin/activity-applications/${id}/review?userName=${encodeURIComponent(userInfo.name)}`, {
          method: 'POST',
          body: JSON.stringify({ action, reason }),
        });
      } else if (type === 'registration') {
        await api.request(`/api/admin/activity-registrations/${id}/review`, {
          method: 'POST',
          body: JSON.stringify({ action, reason, reviewerName: userInfo.name }),
        });
      }
      setMessage(`${action === 'approve' ? '通过' : '拒绝'}成功`);
      loadAdminReviews();
      loadUserStatus();
    } catch (error) {
      setMessage(error.message || '操作失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="review-status">
      <div className="header">
        <button onClick={onBack} className="back-button">← 返回</button>
        <h2>审核状态</h2>
      </div>

      <div className="tabs">
        <button 
          className={activeTab === 'club' ? 'active' : ''}
          onClick={() => setActiveTab('club')}
        >
          {isAdmin ? '社团创建审核' : '社团审核状态'}
        </button>
        <button 
          className={activeTab === 'activity' ? 'active' : ''}
          onClick={() => setActiveTab('activity')}
        >
          {isAdmin ? '活动创建审核' : '活动审核状态'}
        </button>
        <button 
          className={activeTab === 'registration' ? 'active' : ''}
          onClick={() => setActiveTab('registration')}
        >
          {isAdmin ? '活动报名审核' : '活动报名状态'}
        </button>
      </div>

      {activeTab === 'club' && (
        <div className="club-review">
          {isAdmin ? (
            <div className="admin-review-list">
              <h3>社团创建审核</h3>
              {clubApplications.length === 0 ? (
                <p>暂无待审核的社团申请</p>
              ) : (
                <div className="review-list">
                  {clubApplications.map(app => (
                    <div key={app._id} className="review-item">
                      <div className="review-header">
                        <h4>{app.clubName}</h4>
                        <span className={`status-badge ${app.status}`}>
                          {app.status === 'pending' ? '待审核' : app.status === 'approved' ? '已通过' : '已拒绝'}
                        </span>
                      </div>
                      <div className="review-content">
                        <p><strong>申请人：</strong>{app.applicant.name} ({app.applicant.class})</p>
                        <p><strong>社团介绍：</strong>{app.description}</p>
                        <p><strong>活动地点：</strong>{app.location}</p>
                        <p><strong>活动时间：</strong>{app.activityTime}</p>
                        <p><strong>人数限制：</strong>{app.maxMembers}</p>
                        {app.status === 'pending' && (
                          <div className="review-actions">
                            <button 
                              onClick={() => handleReview('club', app._id, 'approve')}
                              className="approve-btn"
                            >
                              通过
                            </button>
                            <button 
                              onClick={() => {
                                const reason = prompt('请输入拒绝原因：');
                                if (reason) {
                                  handleReview('club', app._id, 'reject', reason);
                                }
                              }}
                              className="reject-btn"
                            >
                              拒绝
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="user-status">
              <h3>社团审核状态</h3>
              {clubStatus ? (
                <div className="status-item">
                  <p><strong>社团名称：</strong>{clubStatus.clubName}</p>
                  <p><strong>状态：</strong>
                    <span className={`status-badge ${clubStatus.status}`}>
                      {clubStatus.status === 'approved' ? '已通过' : clubStatus.status === 'pending' ? '待审核' : '已拒绝'}
                    </span>
                  </p>
                  {clubStatus.status === 'rejected' && clubStatus.rejectedReason && (
                    <p><strong>拒绝原因：</strong>{clubStatus.rejectedReason}</p>
                  )}
                </div>
              ) : (
                <p>暂无社团报名记录</p>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="activity-review">
          {isAdmin ? (
            <div className="admin-review-list">
              <h3>活动创建审核</h3>
              {activityApplications.length === 0 ? (
                <p>暂无待审核的活动申请</p>
              ) : (
                <div className="review-list">
                  {activityApplications.map(app => (
                    <div key={app._id} className="review-item">
                      <div className="review-header">
                        <h4>{app.title}</h4>
                        <span className={`status-badge ${app.status}`}>
                          {app.status === 'pending' ? '待审核' : app.status === 'approved' ? '已通过' : '已拒绝'}
                        </span>
                      </div>
                      <div className="review-content">
                        <p><strong>组织者：</strong>{app.organizer.name} ({app.organizer.class})</p>
                        <p><strong>活动时间：</strong>{new Date(app.activityTime).toLocaleString()}</p>
                        <p><strong>活动地点：</strong>{app.location}</p>
                        <p><strong>活动人数：</strong>{app.participantCount}</p>
                        {app.status === 'pending' && (
                          <div className="review-actions">
                            <button 
                              onClick={() => handleReview('activity', app._id, 'approve')}
                              className="approve-btn"
                            >
                              通过
                            </button>
                            <button 
                              onClick={() => {
                                const reason = prompt('请输入拒绝原因：');
                                if (reason) {
                                  handleReview('activity', app._id, 'reject', reason);
                                }
                              }}
                              className="reject-btn"
                            >
                              拒绝
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="user-status">
              <h3>活动审核状态</h3>
              {activityStatus.length === 0 ? (
                <p>暂无活动创建记录</p>
              ) : (
                <div className="status-list">
                  {activityStatus.map(activity => (
                    <div key={activity._id} className="status-item">
                      <p><strong>活动名称：</strong>{activity.title}</p>
                      <p><strong>状态：</strong>
                        <span className={`status-badge ${activity.status}`}>
                          {activity.status === 'approved' ? '已通过' : activity.status === 'pending' ? '待审核' : '已拒绝'}
                        </span>
                      </p>
                      {activity.status === 'rejected' && activity.rejectedReason && (
                        <p><strong>拒绝原因：</strong>{activity.rejectedReason}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'registration' && (
        <div className="registration-review">
          {isAdmin ? (
            <div className="admin-review-list">
              <h3>活动报名审核</h3>
              {activityRegistrations.length === 0 ? (
                <p>暂无待审核的活动报名</p>
              ) : (
                <div className="review-list">
                  {activityRegistrations.map(reg => (
                    <div key={reg._id} className="review-item">
                      <div className="review-header">
                        <h4>{reg.activityTitle}</h4>
                        <span className={`status-badge ${reg.status}`}>
                          {reg.status === 'pending' ? '待审核' : reg.status === 'approved' ? '已通过' : '已拒绝'}
                        </span>
                      </div>
                      <div className="review-content">
                        <p><strong>报名人：</strong>{reg.applicant.name} ({reg.applicant.class})</p>
                        <p><strong>联系方式：</strong>{reg.applicant.contact}</p>
                        <p><strong>申请原因：</strong>{reg.reason}</p>
                        {reg.status === 'pending' && (
                          <div className="review-actions">
                            <button 
                              onClick={() => handleReview('registration', reg._id, 'approve')}
                              className="approve-btn"
                            >
                              通过
                            </button>
                            <button 
                              onClick={() => {
                                const reason = prompt('请输入拒绝原因：');
                                if (reason) {
                                  handleReview('registration', reg._id, 'reject', reason);
                                }
                              }}
                              className="reject-btn"
                            >
                              拒绝
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="user-status">
              <h3>活动报名状态</h3>
              {registrationStatus.length === 0 ? (
                <p>暂无活动报名记录</p>
              ) : (
                <div className="status-list">
                  {registrationStatus.map(reg => (
                    <div key={reg._id} className="status-item">
                      <p><strong>活动名称：</strong>{reg.activityTitle}</p>
                      <p><strong>状态：</strong>
                        <span className={`status-badge ${reg.status}`}>
                          {reg.status === 'approved' ? '已通过' : reg.status === 'pending' ? '待审核' : '已拒绝'}
                        </span>
                      </p>
                      {reg.status === 'rejected' && reg.rejectedReason && (
                        <p><strong>拒绝原因：</strong>{reg.rejectedReason}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {message && (
        <div className={`message ${message.includes('成功') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}
    </div>
  );
}
