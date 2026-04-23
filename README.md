# Vita Mahjong Demo

仿照 Vita Mahjong（Google Play 1 亿+ 下载）制作的精简版 Web Demo，面试作业项目。

**[在线体验 →](https://vita-mahjong-demo.vercel.app)** | **[GitHub →](https://github.com/tguoae-bit/vita-mahjong-demo)**

---

## 项目简介

Mahjong Solitaire 玩法：将两两相同的牌配对消除，直到清空牌堆。特色：多层立体堆叠（伪 3D）、遮挡判定、背面牌记忆机制、AI 辅助生成 20 关关卡数据。

## 功能清单

- ✅ 20 关可玩关卡，难度波浪形递进
- ✅ 核心玩法：配对消除、遮挡判定、多层堆叠（最多 4 层）
- ✅ 背面牌记忆机制（点击翻开，3 秒后自动扣回）
- ✅ 提示道具（高亮一对可消除的牌）
- ✅ 配对成功粒子碰撞动效
- ✅ 三页流程：首页 → 游戏页 → 结果页
- ✅ 关卡进度本地持久化（localStorage）
- ✅ 手机画布 375×812，居中显示于任意屏幕

## 技术栈

| 模块 | 选型 |
|------|------|
| 前端框架 | React 19 + TypeScript |
| 构建工具 | Vite 8 |
| 样式 | 纯 CSS（无 UI 库） |
| 状态管理 | useState + useReducer |
| 持久化 | localStorage |
| 部署 | Vercel |

## 本地运行

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 重新生成全部 20 关 JSON
npm run gen
```

## 项目结构

```
src/
├── components/          # UI 组件
│   ├── Tile.tsx         # 单张牌（伪 3D 视觉）
│   ├── Board.tsx        # 牌堆主板
│   ├── PhoneFrame.tsx   # 手机画布外框
│   ├── CollisionFX.tsx  # 粒子碰撞动效
│   ├── HomeScreen.tsx   # 首页
│   └── ResultScreen.tsx # 结果页
├── game/
│   ├── rules.ts         # isTileClickable / isMatch
│   └── state.ts         # 游戏状态管理
├── generator/           # AI 关卡生成器
│   ├── layouts.ts       # 5 种布局模板
│   ├── faceAssigner.ts  # 花色分配
│   ├── solver.ts        # DFS 可解性验证
│   └── runGenerator.ts  # 批量生成脚本
└── levels/              # level_01.json ~ level_20.json
```

## 关卡生成工作流

```
布局模板（layouts.ts）
    ↓ 生成 {x, y, z} 坐标列表
花色分配（faceAssigner.ts）
    ↓ 两两配对，随机打乱
DFS 求解器（solver.ts）
    ↓ 验证全局可解（所有背面牌视为已翻开）
输出 level_XX.json
```
