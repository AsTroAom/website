# Bug修复清单

## 🔍 已发现并修复的Bug

### 1. ✅ clubRoutes.js - 用户社团信息查询bug
**问题**：`populate('clubId')`可能返回null，导致访问`member.clubId._id`时报错
**位置**：`server/routes/clubRoutes.js` 第39-46行
**修复**：
```javascript
// 修复前
const member = await ClubMember.findOne({ ... }).populate('clubId');
res.json({
  clubId: member.clubId._id,  // 可能报错
  ...
});

// 修复后
const member = await ClubMember.findOne({ ... }).populate('clubId');
if (!member || !member.clubId) {
  return res.json(null);
}
res.json({
  clubId: member.clubId._id || member.clubId,  // 添加安全检查
  ...
});
```

### 2. ✅ clubRoutes.js - 社团轮换时间窗口逻辑bug
**问题**：周四21:50的判断逻辑有误，`isMondayToThursday`包含了周四，导致逻辑重复
**位置**：`server/routes/clubRoutes.js` 第120-125行
**修复**：
```javascript
// 修复前
const isMondayToThursday = day >= 1 && day <= 4;  // 包含了周四
const isThursdayBefore950PM = day === 4 && ...;

// 修复后
const isMondayToWednesday = day >= 1 && day <= 3;  // 只到周三
const isThursdayBefore950PM = day === 4 && ...;
```

### 3. ✅ activityRoutes.js - 活动阶段populate问题
**问题**：ActivityApplication的stages字段是数组，不是引用，使用populate会失败
**位置**：`server/routes/activityRoutes.js` 第21-24行
**修复**：
```javascript
// 修复前
const activity = await ActivityApplication.findById(id).populate('stages');

// 修复后
const activity = await ActivityApplication.findById(id);
const stages = await ActivityStage.find({ activityId: activity._id }).sort({ order: 1 });
const activityObj = activity.toObject();
activityObj.stages = stages;
res.json(activityObj);
```

### 4. ✅ adminRoutes.js - 活动报名审核权限检查
**问题**：缺少reviewerName的验证，可能导致空值错误
**位置**：`server/routes/adminRoutes.js` 第192-199行
**修复**：
```javascript
// 修复后添加
if (!reviewerName) {
  return res.status(400).json({ error: '缺少审核人信息' });
}
```

### 5. ✅ adminRoutes.js - CSV导出时的null检查
**问题**：member.clubId可能为null，调用toString()会报错
**位置**：`server/routes/adminRoutes.js` 第274-283行
**修复**：
```javascript
// 修复前
members.forEach(member => {
  const club = clubMap.get(member.clubId.toString());  // 可能报错
  ...
});

// 修复后
members.forEach(member => {
  const clubIdStr = member.clubId ? member.clubId.toString() : null;
  if (clubIdStr) {
    const club = clubMap.get(clubIdStr);
    ...
  }
});
```

## ⚠️ 潜在问题和建议

### 1. 数据一致性
**问题**：ClubMember和Club中的members数组可能不同步
**建议**：考虑使用数据库事务或在应用层确保一致性

### 2. 并发控制
**问题**：社团人数限制检查可能存在并发问题
**建议**：使用数据库锁或乐观锁机制

### 3. 时间同步
**问题**：前端时间判断依赖客户端时间，可能与服务器不一致
**建议**：前端时间判断仅用于UI提示，实际验证应在服务器端进行

### 4. 错误处理
**问题**：部分API缺少详细的错误信息
**建议**：统一错误处理中间件，返回更详细的错误信息

### 5. 性能优化
**问题**：活动阶段状态更新在每次查询时都会保存
**建议**：使用缓存或批量更新机制

### 6. 数据验证
**问题**：部分输入数据缺少格式验证（如邮箱、电话等）
**建议**：添加数据验证中间件（如express-validator）

### 7. 文件上传
**问题**：文件上传缺少大小和类型限制
**建议**：添加文件验证和限制

### 8. 权限控制
**问题**：部分API缺少权限验证
**建议**：统一权限验证中间件

## 🧪 测试建议

1. **单元测试**：为每个路由添加单元测试
2. **集成测试**：测试完整的业务流程
3. **压力测试**：测试并发场景下的性能
4. **边界测试**：测试边界条件和异常情况

## 📝 代码质量改进建议

1. 添加JSDoc注释
2. 统一错误处理格式
3. 添加日志记录
4. 使用环境变量管理配置
5. 添加API文档（Swagger）
