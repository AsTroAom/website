import React, { useState, useEffect } from 'react';
import api from './api';
import './App.css';

export default function ActivityManagement({ userInfo, onBack }) {
  const [activeTab, setActiveTab] = useState('organize'); // organize, register
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // 活动组织表单
  const [organizeForm, setOrganizeForm] = useState({
    title: '',
    participantCount: 10,
    activityTime: '',
    location: '',
    description: '',
    process: '',
    requirements: '',
    files: [],
    stages: [
      { name: '活动准备', type: 'preparation', startTime: '', endTime: '', description: '', order: 0 },
      { name: '活动开始', type: 'ongoing', startTime: '', endTime: '', description: '', order: 1 },
      { name: '活动结束后', type: 'completed', startTime: '', endTime: '', description: '', order: 2 }
    ]
  });
  
  // 活动报名表单
  const [registerForm, setRegisterForm] = useState({
    activityId: '',
    reason: '',
    contact: ''
  });

  useEffect(() => {
    if (activeTab === 'register') {
      loadActivities();
    }
  }, [activeTab]);

  const loadActivities = async () => {
    try {
      const data = await api.activity.getAll();
      setActivities(data.filter(a => a.status === 'approved'));
    } catch (error) {
      console.error('加载活动列表失败:', error);
      setMessage('加载活动列表失败');
    }
  };

  const handleAddStage = () => {
    setOrganizeForm({
      ...organizeForm,
      stages: [
        ...organizeForm.stages,
        { name: '', type: 'custom', startTime: '', endTime: '', description: '', order: organizeForm.stages.length }
      ]
    });
  };

  const handleUpdateStage = (index, field, value) => {
    const newStages = [...organizeForm.stages];
    newStages[index][field] = value;
    setOrganizeForm({ ...organizeForm, stages: newStages });
  };

  const handleRemoveStage = (index) => {
    const newStages = organizeForm.stages.filter((_, i) => i !== index);
    setOrganizeForm({ ...organizeForm, stages: newStages });
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    setLoading(true);
    try {
      const uploadedFiles = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.upload.file(formData);
        uploadedFiles.push(response.filePath);
      }
      setOrganizeForm({ ...organizeForm, files: [...organizeForm.files, ...uploadedFiles] });
      setMessage('文件上传成功');
    } catch (error) {
      setMessage('文件上传失败');
    } finally {
      setLoading(false);
    }
  };

  const handleOrganize = async () => {
    if (!organizeForm.title || !organizeForm.location || !organizeForm.activityTime) {
      setMessage('请填写必填项：活动名称、活动地点、活动时间');
      return;
    }
    
    // 验证阶段时间
    for (const stage of organizeForm.stages) {
      if (!stage.name || !stage.startTime || !stage.endTime) {
        setMessage('请完善所有阶段的信息（名称、开始时间、结束时间）');
        return;
      }
    }
    
    setLoading(true);
    setMessage('');
    
    try {
      await api.activity.create({
        ...organizeForm,
        userID: userInfo.userID,
        name: userInfo.name,
        class: userInfo.class
      });
      setMessage('活动创建申请已提交，等待管理员审核');
      setOrganizeForm({
        title: '',
        participantCount: 10,
        activityTime: '',
        location: '',
        description: '',
        process: '',
        requirements: '',
        files: [],
        stages: [
          { name: '活动准备', type: 'preparation', startTime: '', endTime: '', description: '', order: 0 },
          { name: '活动开始', type: 'ongoing', startTime: '', endTime: '', description: '', order: 1 },
          { name: '活动结束后', type: 'completed', startTime: '', endTime: '', description: '', order: 2 }
        ]
      });
    } catch (error) {
      setMessage(error.message || '创建失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!registerForm.activityId) {
      setMessage('请选择要报名的活动');
      return;
    }
    
    setLoading(true);
    setMessage('');
    
    try {
      await api.activity.register({
        activityId: registerForm.activityId,
        reason: registerForm.reason,
        contact: registerForm.contact,
        userID: userInfo.userID,
        name: userInfo.name,
        class: userInfo.class
      });
      setMessage('报名成功，等待活动组织者审核');
      setRegisterForm({ activityId: '', reason: '', contact: '' });
    } catch (error) {
      setMessage(error.message || '报名失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="activity-management">
      <div className="header">
        <button onClick={onBack} className="back-button">← 返回</button>
        <h2>活动事宜</h2>
      </div>

      <div className="tabs">
        <button 
          className={activeTab === 'organize' ? 'active' : ''}
          onClick={() => setActiveTab('organize')}
        >
          活动组织
        </button>
        <button 
          className={activeTab === 'register' ? 'active' : ''}
          onClick={() => setActiveTab('register')}
        >
          活动报名
        </button>
      </div>

      {activeTab === 'organize' && (
        <div className="activity-organize">
          <h3>活动组织</h3>
          <div className="form-group">
            <label>活动名称 *：</label>
            <input
              type="text"
              value={organizeForm.title}
              onChange={(e) => setOrganizeForm({ ...organizeForm, title: e.target.value })}
              placeholder="请输入活动名称"
            />
          </div>
          <div className="form-group">
            <label>活动人数 *：</label>
            <input
              type="number"
              value={organizeForm.participantCount}
              onChange={(e) => setOrganizeForm({ ...organizeForm, participantCount: parseInt(e.target.value) || 10 })}
              min="1"
            />
          </div>
          <div className="form-group">
            <label>活动时间 *：</label>
            <input
              type="datetime-local"
              value={organizeForm.activityTime}
              onChange={(e) => setOrganizeForm({ ...organizeForm, activityTime: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>活动地点 *：</label>
            <input
              type="text"
              value={organizeForm.location}
              onChange={(e) => setOrganizeForm({ ...organizeForm, location: e.target.value })}
              placeholder="请输入活动地点"
            />
          </div>
          <div className="form-group">
            <label>活动简要描述：</label>
            <textarea
              value={organizeForm.description}
              onChange={(e) => setOrganizeForm({ ...organizeForm, description: e.target.value })}
              placeholder="请输入活动简要描述"
            />
          </div>
          <div className="form-group">
            <label>活动流程：</label>
            <textarea
              value={organizeForm.process}
              onChange={(e) => setOrganizeForm({ ...organizeForm, process: e.target.value })}
              placeholder="请描述活动流程"
            />
          </div>
          <div className="form-group">
            <label>活动需求：</label>
            <textarea
              value={organizeForm.requirements}
              onChange={(e) => setOrganizeForm({ ...organizeForm, requirements: e.target.value })}
              placeholder="如：经费、人员、技术等需求"
            />
          </div>
          <div className="form-group">
            <label>上传文件（可选）：</label>
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
            />
            {organizeForm.files.length > 0 && (
              <div className="uploaded-files">
                {organizeForm.files.map((file, index) => (
                  <span key={index} className="file-tag">{file}</span>
                ))}
              </div>
            )}
          </div>
          
          <div className="stages-section">
            <h4>活动阶段设置</h4>
            {organizeForm.stages.map((stage, index) => (
              <div key={index} className="stage-item">
                <div className="form-group">
                  <label>阶段名称 *：</label>
                  <input
                    type="text"
                    value={stage.name}
                    onChange={(e) => handleUpdateStage(index, 'name', e.target.value)}
                    placeholder="如：活动准备、活动开始等"
                  />
                </div>
                <div className="form-group">
                  <label>开始时间 *：</label>
                  <input
                    type="datetime-local"
                    value={stage.startTime}
                    onChange={(e) => handleUpdateStage(index, 'startTime', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>结束时间 *：</label>
                  <input
                    type="datetime-local"
                    value={stage.endTime}
                    onChange={(e) => handleUpdateStage(index, 'endTime', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>阶段描述：</label>
                  <textarea
                    value={stage.description}
                    onChange={(e) => handleUpdateStage(index, 'description', e.target.value)}
                    placeholder="描述该阶段的具体内容"
                  />
                </div>
                {stage.type === 'custom' && (
                  <button 
                    onClick={() => handleRemoveStage(index)}
                    className="remove-stage-btn"
                  >
                    删除此阶段
                  </button>
                )}
              </div>
            ))}
            <button onClick={handleAddStage} className="add-stage-btn">
              + 添加自定义阶段
            </button>
          </div>

          <button onClick={handleOrganize} disabled={loading}>
            {loading ? '提交中...' : '创建活动'}
          </button>
        </div>
      )}

      {activeTab === 'register' && (
        <div className="activity-register">
          <h3>活动报名</h3>
          <div className="form-group">
            <label>选择活动：</label>
            <select 
              value={registerForm.activityId}
              onChange={(e) => setRegisterForm({ ...registerForm, activityId: e.target.value })}
            >
              <option value="">请选择</option>
              {activities.map(activity => (
                <option key={activity._id} value={activity._id}>
                  {activity.title} - {new Date(activity.activityTime).toLocaleString()}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>姓名：</label>
            <input
              type="text"
              value={userInfo?.name || ''}
              disabled
            />
          </div>
          <div className="form-group">
            <label>班级：</label>
            <input
              type="text"
              value={userInfo?.class || ''}
              disabled
            />
          </div>
          <div className="form-group">
            <label>申请原因：</label>
            <textarea
              value={registerForm.reason}
              onChange={(e) => setRegisterForm({ ...registerForm, reason: e.target.value })}
              placeholder="请说明申请原因"
            />
          </div>
          <div className="form-group">
            <label>联系方式：</label>
            <input
              type="text"
              value={registerForm.contact}
              onChange={(e) => setRegisterForm({ ...registerForm, contact: e.target.value })}
              placeholder="请输入联系方式"
            />
          </div>
          <button onClick={handleRegister} disabled={loading}>
            {loading ? '提交中...' : '提交报名'}
          </button>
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
