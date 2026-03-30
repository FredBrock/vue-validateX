# 国籍与证件表单实现说明

## 1. 文档目的

本文档说明当前“国籍与证件类型”表单的实现方案，面向后续接手开发和维护的工程师。重点包括：

- 当前功能行为和边界
- 代码分层与职责划分
- 核心类型、接口和数据流
- 规则策略的组织方式
- 测试覆盖点
- 后续新增国籍、证件类型、校验策略的具体扩展步骤

本文档基于当前已落地实现编写，不描述未实现能力。

## 2. 当前功能行为

当前页面实现了一个包含“国籍”和“证件类型”的表单，交互规则如下：

- 国籍下拉框展示全部国籍选项
- 证件类型下拉框展示全部证件类型选项
- 证件类型不是按国籍联动过滤，而是全量展示
- 用户切换证件类型时，系统会按当前国籍进行即时交叉校验
- 若证件类型与当前国籍不匹配，会弹窗提示，并保持原有已选证件不变
- 用户提交表单时，系统会再次执行同一套校验逻辑
- 若提交时组合不合法，会弹窗提示并阻止提交
- 若提交时组合合法，会弹窗显示最终选择结果

当前默认选择为：

- 国籍：`中华人民共和国`
- 证件类型：`居民身份证`

## 3. 设计目标

该实现没有把规则继续写死在 Vue 组件中，而是采用“配置驱动 + 策略模式 + 服务层”的结构，主要目标是：

- 新增证件类型时，尽量只改配置
- 新增国籍时，尽量只改配置并复用现有规则
- 新增校验规则时，不需要改组件结构
- 让校验逻辑可以独立测试，而不是只能通过组件测试覆盖
- 保持组件层足够薄，只处理视图和交互

## 4. 整体架构

当前实现分为 4 个核心层次：

### 4.1 目录层 `catalog`

职责：

- 管理全量证件类型定义
- 管理全量国籍定义
- 让国籍通过 `policyId` 绑定业务规则，而不是直接内嵌校验代码

当前文件：

- `src/features/identity-form/catalog.ts`

### 4.2 策略层 `policies`

职责：

- 管理不同国籍规则对应的策略对象
- 通过策略注册表把 `policyId` 映射到具体策略
- 把允许哪些证件的规则表达成可组合的规则函数

当前文件：

- `src/features/identity-form/policies.ts`

### 4.3 服务层 `service`

职责：

- 对组件暴露统一查询与校验接口
- 负责从目录中查国籍和证件
- 负责根据国籍找到对应策略
- 负责返回允许的证件集合
- 负责统一生成校验失败提示文案
- 负责默认值和兜底逻辑

当前文件：

- `src/features/identity-form/service.ts`

### 4.4 组件层 `App.vue`

职责：

- 维护页面表单状态
- 渲染国籍和证件下拉框
- 响应用户选择和提交动作
- 调用服务层执行校验
- 在失败时弹窗并回退 UI 选项

当前文件：

- `src/App.vue`

## 5. 目录结构

当前与该功能相关的主要目录如下：

```text
src/
  App.vue
  __tests__/
    App.spec.ts
  features/
    identity-form/
      catalog.ts
      policies.ts
      service.ts
      types.ts
      __tests__/
        service.spec.ts
```

这套目录结构的意图是把“业务规则”集中在 `features/identity-form` 下，避免继续散落在页面组件中。

## 6. 核心类型说明

当前主要类型定义位于：

- `src/features/identity-form/types.ts`

### 6.1 标识类型

```ts
export type NationalityId = string
export type DocumentTypeId = string
export type PolicyId = string
```

用途：

- 用字符串 ID 作为稳定标识
- 避免组件和规则直接依赖展示文案
- 为后续扩展枚举或后端下发配置留接口

### 6.2 校验阶段

```ts
export type ValidationPhase = 'change' | 'submit'
```

用途：

- 区分“选择时校验”和“提交时校验”
- 当前策略尚未区分两种阶段的不同规则，但接口已预留扩展能力

### 6.3 证件类型定义

```ts
export type DocumentDefinition = {
  id: DocumentTypeId
  label: string
}
```

用途：

- 定义证件类型的最小信息集合
- 当前仅需要 `id` 和 `label`
- 如果未来要增加排序、启用状态、展示说明，可在此扩展

### 6.4 国籍定义

```ts
export type NationalityDefinition = {
  id: NationalityId
  label: string
  description: string
  policyId: PolicyId
}
```

用途：

- 保存国籍基本展示信息
- 通过 `policyId` 绑定规则策略
- 不把规则内容直接写在国籍定义中

### 6.5 校验上下文

```ts
export type ValidationContext = {
  nationalityId: NationalityId
  documentTypeId: DocumentTypeId
  phase: ValidationPhase
}
```

用途：

- 作为策略输入参数
- 保证校验只依赖业务上下文，不依赖组件状态

### 6.6 校验结果

```ts
export type ValidationResult = {
  valid: boolean
  allowedDocumentTypeIds: DocumentTypeId[]
  message?: string
}
```

用途：

- `valid`：当前组合是否合法
- `allowedDocumentTypeIds`：当前国籍允许的证件集合
- `message`：失败时的统一提示文案

这里将允许的证件集合放进结果中，是为了同时支持：

- 当前国籍可选项提示文案
- 失败提示文案生成
- 未来可能的禁用态展示或说明区块

### 6.7 策略接口

```ts
export interface SelectionPolicy {
  id: PolicyId
  validate(ctx: ValidationContext): Omit<ValidationResult, 'message'>
}
```

用途：

- 把每一类业务规则抽象成统一策略接口
- 策略只负责判定，不负责 UI 交互
- 策略不生成提示文案，文案交给 service 统一处理

这样可以保证规则逻辑和界面行为解耦。

## 7. 目录配置实现

### 7.1 证件目录 `documentCatalog`

当前定义：

- `resident-id`：居民身份证
- `passport`：护照
- `military-id`：军人证
- `hk-macao-taiwan-document`：港澳台证件
- `permanent-residence-id`：外国人永久居留身份证

特点：

- 证件类型是全量展示的基础数据源
- 组件永远从这里拿下拉框选项
- 校验逻辑不会影响证件下拉中的展示范围

### 7.2 国籍目录 `nationalityCatalog`

当前定义：

- `china-mainland` -> `mainland-policy`
- `china-hong-kong` -> `greater-china-policy`
- `china-macao` -> `greater-china-policy`
- `china-taiwan` -> `greater-china-policy`
- `foreign` -> `foreign-policy`

特点：

- 多个国籍可以复用同一套策略
- 国籍本身只关心“绑定哪条规则”，不关心规则细节
- 新增国籍时通常只需要新增一条目录项，并绑定已有 `policyId`

## 8. 策略层实现

当前策略位于：

- `src/features/identity-form/policies.ts`

### 8.1 规则函数 `allowDocuments`

```ts
function allowDocuments(documentTypeIds: DocumentTypeId[]): PolicyRule
```

作用：

- 返回一个规则函数
- 仅用于判断当前证件类型是否在允许列表中

这是当前最基础的规则单元。

### 8.2 策略组合器 `composePolicy`

```ts
function composePolicy(
  id: string,
  allowedDocumentTypeIds: DocumentTypeId[],
  rules: PolicyRule[],
): SelectionPolicy
```

作用：

- 把多个规则函数组合成一个完整策略
- 当前通过 `rules.every(...)` 判断是否全部通过

当前实现虽然只有 allow-list 校验，但这里已经为后续更复杂规则预留了组合入口，例如：

- 某些阶段只允许特定证件
- 某些证件需要额外字段
- 某类国籍在特定场景下规则不同

### 8.3 允许列表策略工厂 `createAllowListPolicy`

```ts
function createAllowListPolicy(id: string, allowedDocumentTypeIds: DocumentTypeId[]): SelectionPolicy
```

作用：

- 简化最常见的 allow-list 场景
- 当前所有策略都通过该工厂创建

### 8.4 策略注册表 `policyRegistry`

当前定义了 3 条策略：

#### `mainland-policy`

允许：

- `resident-id`
- `military-id`

对应国籍：

- `中华人民共和国`

#### `greater-china-policy`

允许：

- `hk-macao-taiwan-document`
- `passport`

对应国籍：

- `中国香港`
- `中国澳门`
- `中国台湾`

#### `foreign-policy`

允许：

- `passport`
- `permanent-residence-id`

对应国籍：

- `其他外籍（如美国等）`

### 8.5 为什么采用策略注册表

这样做的价值是：

- 国籍和规则解耦
- 多个国籍可以共享同一规则
- 新增规则时只需要往注册表里加一条策略
- 组件层不需要知道规则来源

## 9. 服务层实现

当前服务位于：

- `src/features/identity-form/service.ts`

导出的主入口：

```ts
export const identityFormService = createIdentityFormService()
```

### 9.1 `createMapById`

作用：

- 把目录数组转换为按 `id` 索引的映射对象
- 提高查找效率
- 避免组件和 service 重复写 `find`

### 9.2 默认值和兜底

服务初始化时会缓存：

- 默认国籍：`nationalityCatalog[0]`
- 默认证件：`documentCatalog[0]`
- 默认策略：默认国籍绑定的策略

作用：

- 保证未找到数据时仍能返回稳定结果
- 防止因配置错误导致运行时直接抛异常

### 9.3 `getAllDocuments()`

返回：

- 全量证件目录

用途：

- 供组件渲染证件类型下拉框

### 9.4 `getAllNationalities()`

返回：

- 全量国籍目录

用途：

- 供组件渲染国籍下拉框

### 9.5 `getDocument(documentTypeId)`

用途：

- 根据证件 ID 取证件定义
- 若未找到，回退到默认证件

### 9.6 `getNationality(nationalityId)`

用途：

- 根据国籍 ID 取国籍定义
- 若未找到，回退到默认国籍

### 9.7 `getPolicy(nationalityId)`

用途：

- 先根据国籍拿到 `policyId`
- 再从 `policyRegistry` 查找对应策略
- 若策略不存在，回退到默认策略

### 9.8 `getAllowedDocuments(nationalityId)`

用途：

- 返回当前国籍允许的证件定义列表

当前实现方式：

- 根据国籍拿到策略
- 调用策略 `validate(...)`
- 读取其中的 `allowedDocumentTypeIds`
- 映射回完整证件定义

当前该方法主要用于：

- 页面“当前国籍可选”提示文案

### 9.9 `validateSelection(ctx)`

这是服务层最核心的方法。

职责：

- 查当前国籍
- 查当前证件
- 查当前策略
- 让策略判断组合是否合法
- 若失败，统一生成用户可见文案

失败文案格式为：

```text
{国籍名称}不能选择“{证件名称}”，请改选：{允许证件名称列表}。
```

例如：

```text
中华人民共和国不能选择“护照”，请改选：居民身份证、军人证。
```

### 9.10 `getDefaultSelection()`

返回：

```ts
{
  nationalityId: defaultNationality.id,
  documentTypeId: defaultDocument.id,
}
```

用途：

- 供组件初始化表单状态

## 10. 组件层实现

当前页面位于：

- `src/App.vue`

组件层不再直接维护国籍规则，只负责调用 `identityFormService`。

### 10.1 初始化数据

组件在初始化时会读取：

- `identityFormService.getAllNationalities()`
- `identityFormService.getAllDocuments()`
- `identityFormService.getDefaultSelection()`

### 10.2 计算属性

组件通过 service 获取：

- 当前选中的国籍定义
- 当前选中的证件定义
- 当前国籍允许的证件列表
- 当前国籍可选证件名称文本

这样组件不需要自己去理解规则。

### 10.3 `handleNationalityChange`

行为：

- 用户切换国籍
- 组件直接更新 `form.nationality`
- 不自动修改当前证件

原因：

- 当前交互要求允许用户先切换国籍
- 不强制替换已选证件
- 由后续证件选择或提交动作触发校验

### 10.4 `handleDocumentChange`

行为：

1. 读取用户想切换到的新证件类型
2. 调用 `validateSelection(..., 'change')`
3. 若校验失败：
   - 弹窗提示
   - 将 DOM 的 `select.value` 恢复为原值
   - 不更新 `form.documentType`
4. 若校验成功：
   - 更新 `form.documentType`

这是“选择不通过则弹窗提示，并且不改变选项”的核心实现点。

### 10.5 `handleSubmit`

行为：

1. 调用 `validateSelection(..., 'submit')`
2. 若失败：
   - 弹窗提示
   - 阻止提交
3. 若成功：
   - 弹窗显示已选择的国籍和证件类型

## 11. 数据流说明

### 11.1 页面初始化流程

```text
App.vue
  -> 调用 identityFormService.getDefaultSelection()
  -> 初始化 form.nationality / form.documentType
  -> 调用 getAllNationalities() / getAllDocuments()
  -> 渲染下拉框
```

### 11.2 证件选择流程

```text
用户选择证件
  -> App.vue.handleDocumentChange
  -> identityFormService.validateSelection({ nationalityId, documentTypeId, phase: 'change' })
  -> service 根据 nationality 找 policy
  -> policy 校验证件是否合法
  -> service 生成 ValidationResult
  -> App.vue 根据结果决定：
     - 合法：更新状态
     - 非法：alert + 回退 select 值
```

### 11.3 提交流程

```text
用户提交表单
  -> App.vue.handleSubmit
  -> identityFormService.validateSelection({ nationalityId, documentTypeId, phase: 'submit' })
  -> 若失败：alert 并阻止提交
  -> 若成功：alert 显示提交结果
```

## 12. 当前规则清单

### 12.1 中华人民共和国

允许证件：

- 居民身份证
- 军人证

不允许：

- 护照
- 港澳台证件
- 外国人永久居留身份证

### 12.2 中国香港 / 中国澳门 / 中国台湾

允许证件：

- 港澳台证件
- 护照

不允许：

- 居民身份证
- 军人证
- 外国人永久居留身份证

### 12.3 其他外籍（如美国等）

允许证件：

- 护照
- 外国人永久居留身份证

不允许：

- 居民身份证
- 军人证
- 港澳台证件

## 13. 为什么选择“全量展示 + 校验”而不是“联动过滤”

当前实现明确采用“证件全量展示，选择时校验”，而不是切国籍后动态过滤证件选项，原因包括：

- 可以明确告诉用户有哪些证件类型是系统支持的
- 用户可以看到完整证件集合，不会因为切国籍而误以为系统不支持某类证件
- 业务规则集中在校验层，而不是同时分散在展示层和提交层
- 当规则变复杂时，组件无需维护多套展示分支

这意味着：

- 展示层始终稳定
- 业务判断全部集中在服务层和策略层

## 14. 测试覆盖

当前测试分为两层。

### 14.1 组件测试

文件：

- `src/__tests__/App.spec.ts`

当前覆盖点：

- 页面能展示全部证件类型
- 非法证件选择时会弹窗
- 非法证件选择后保持原值不变
- 切换国籍后，辅助文案会更新为当前规则
- 非法组合提交时会被拦截
- 合法组合提交时会成功

### 14.2 服务测试

文件：

- `src/features/identity-form/__tests__/service.spec.ts`

当前覆盖点：

- 获取全量证件目录
- 获取中国内地允许的证件列表
- 港澳台复用同一套策略
- 非法组合返回正确的校验结果和错误文案
- 合法组合返回 `valid: true`

### 14.3 为什么需要两层测试

组件测试解决：

- 页面交互是否符合预期
- 弹窗和回退行为是否正确

服务测试解决：

- 规则本身是否正确
- 后续改配置或改策略时能否快速定位问题

如果只有组件测试，规则层回归会更难排查；如果只有服务测试，UI 行为问题又无法覆盖。

## 15. 扩展指南

以下步骤基于当前设计，适用于后续需求扩展。

### 15.1 如何新增一个证件类型

假设要新增“外交护照”。

步骤：

1. 在 `src/features/identity-form/catalog.ts` 的 `documentCatalog` 中新增一条定义

```ts
{ id: 'diplomatic-passport', label: '外交护照' }
```

2. 判断该证件是否应该被某些策略允许
   - 如果允许，在对应策略的 allow-list 中加入 `diplomatic-passport`
   - 如果暂时不允许任何国籍使用，可以先只放目录，不放策略

3. 在 `service.spec.ts` 中补充规则测试
4. 如有需要，在 `App.spec.ts` 中补充交互测试

是否需要改 `App.vue`：

- 不需要

### 15.2 如何新增一个国籍

假设要新增“新加坡”。

步骤：

1. 在 `src/features/identity-form/catalog.ts` 的 `nationalityCatalog` 中新增定义

```ts
{
  id: 'singapore',
  label: '新加坡',
  description: '适用于新加坡籍人士',
  policyId: 'foreign-policy',
}
```

2. 判断该国籍是否可以直接复用已有策略
   - 若与外籍规则一致，直接复用 `foreign-policy`
   - 若规则不同，再新增新策略

3. 在 `service.spec.ts` 中补一条测试，确认允许证件列表正确

是否需要改 `App.vue`：

- 不需要

### 15.3 如何新增一类校验策略

假设新增一类规则：某些地区只能使用专属证件。

步骤：

1. 在 `src/features/identity-form/policies.ts` 中新增策略

示例：

```ts
'special-region-policy': createAllowListPolicy('special-region-policy', [
  'special-region-document',
])
```

2. 在 `policyRegistry` 中注册该策略
3. 在 `nationalityCatalog` 中让对应国籍引用新的 `policyId`
4. 在 `service.spec.ts` 中补充该策略的合法/非法测试

是否需要改 `App.vue`：

- 一般不需要

### 15.4 如何新增复杂规则

如果后续规则不再只是 allow-list，例如：

- 提交时规则比选择时更严格
- 某些证件需要额外字段才算通过
- 某些国籍在不同业务场景下规则不同

建议做法：

1. 继续在 `policies.ts` 中增加新的规则函数
2. 通过 `composePolicy(...)` 组合多个规则
3. 保持 `App.vue` 不直接写业务规则
4. 如需新增上下文参数，优先扩展 `ValidationContext`

例如，可扩展为：

- `scene`
- `hasExtraProof`
- `userType`

而不是把判断直接写回组件事件里。

## 16. 维护建议

后续维护时建议遵守以下原则：

- 不要在 `App.vue` 里新增国籍规则判断
- 国籍和证件新增优先改 `catalog.ts`
- 规则变更优先改 `policies.ts`
- 文案生成优先放 `service.ts`
- 组件只负责消费 `ValidationResult`
- 每次新增规则都至少补一条 service 测试

## 17. 后续可演进方向

在当前结构上，后续可平滑演进为：

- 后端下发国籍与证件配置
- 多页面复用 `identityFormService`
- 不同业务场景使用不同 `ValidationContext`
- 选择非法证件时从弹窗升级为统一错误提示组件
- 将 `App.vue` 中的表单区域拆成独立业务组件

这些扩展都不要求推翻当前结构。

## 18. 总结

当前实现的核心思路是：

- 用 `catalog` 管理静态数据
- 用 `policyRegistry` 管理业务规则
- 用 `service` 提供统一访问和校验能力
- 用 `App.vue` 处理用户交互和渲染

这样做的结果是：

- 新增证件或国籍时改动集中
- 多个国籍可复用同一规则
- 规则测试可以独立于页面
- 组件层保持简单，后续更容易维护和扩展
