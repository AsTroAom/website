import React, { useState, useEffect } from 'react';
import api from './api';
import './App.css';

export default function ActivityDetail({ activityId, onBack }) {
  const [activity, setActivity] = useState(null);
  const [stages, setStages] = useState([]);
  const [currentStage, setCurrentStage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActivity();
    // 每30秒更新一次当前阶段状态
    const interval = setInterval(updateCurrentStage, 30000);
    return () => clearInterval(interval);
  }, [activityId]);

  const loadActivity = async () => {
    try {
      const data = await api.activity.getById(activityId);
      setActivity(data);
      setStages(data.stages || []);
      updateCurrentStage();
    } catch (error) {
      console.error('加载活动详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateCurrentStage = () => {
    const now = new Date();
    // 找到当前进行中的阶段
    const activeStage = stages.find(stage => {
      const startTime = new Date(stage.startTime);
      const endTime = new Date(stage.endTime);
      return now >= startTime && now <= endTime;
    });
    setCurrentStage(activeStage || null);
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  if (!activity) {
    return <div className="error">活动不存在</div>;
  }

  return (
    <div className="activity-detail">
      <div className="header">
        <button onClick={onBack} className="back-button">← 返回</button>
        <h2>{activity.title}</h2>
      </div>

      <div className="activity-info">
        <div className="info-item">
          <strong>活动时间：</strong>
          {new Date(activity.activityTime).toLocaleString()}
        </div>
        <div className="info-item">
          <strong>活动地点：</strong>
          {activity.location}
        </div>
        <div className="info-item">
          <strong>活动人数：</strong>
          {activity.participantCount}
        </div>
        {activity.description && (
          <div className="info-item">
            <strong>活动描述：</strong>
            <p>{activity.description}</p>
          </div>
        )}
        {activity.process && (
          <div className="info-item">
            <strong>活动流程：</strong>
            <p>{activity.process}</p>
          </div>
        )}
        {activity.requirements && (
          <div className="info-item">
            <strong>活动需求：</strong>
            <p>{activity.requirements}</p>
          </div>
        )}
      </div>

      <div className="stages-timeline">
        <h3>活动阶段时间轴</h3>
        <div className="timeline">
          {stages
            .sort((a, b) => a.order - b.order)
            .map((stage, index) => {
              const startTime = new Date(stage.startTime);
              const endTime = new Date(stage.endTime);
              const now = new Date();
              const isActive = now >= startTime && now <= endTime;
              const isPast = now > endTime;
              const isFuture = now < startTime;

              return (
                <div 
                  key={index} 
                  className={`timeline-item ${isActive ? 'active' : ''} ${isPast ? 'past' : ''} ${isFuture ? 'future' : ''}`}
                >
                  <div className="timeline-marker">
                    {isActive && <span className="active-indicator">●</span>}
                    {isPast && <span className="past-indicator">✓</span>}
                    {isFuture && <span className="future-indicator">○</span>}
                  </div>
                  <div className="timeline-content">
                    <h4>{stage.name}</h4>
                    <p className="timeline-time">
                      {startTime.toLocaleString()} - {endTime.toLocaleString()}
                    </p>
                    {stage.description && (
                      <p className="timeline-description">{stage.description}</p>
                    )}
                    {isActive && (
                      <span className="current-badge">当前进行中</span>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
