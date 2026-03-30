# 国籍与证件表单代码生成 Prompt

## 1. 文档说明

本文档提供一组可复用的 AI Prompt，用于让代码生成型 AI 在当前项目技术栈和目录约束下，直接生成“国籍与证件类型”表单功能代码。

适用场景：

- 需要从零生成该功能代码
- 需要让 AI 在类似项目中复刻这套实现
- 需要统一 AI 输出风格，避免每次重复补充约束

本文档包含两套提示词：

- 主 Prompt：约束完整，适合首次生成或要求高一致性时使用
- 短版 Prompt：适合需求已明确、希望快速生成代码时使用

## 2. 使用建议

### 2.1 何时使用主 Prompt

推荐在以下情况使用主 Prompt：

- 第一次让 AI 生成该功能
- 需要 AI 严格遵守当前项目目录结构
- 需要同时生成代码、测试和验证步骤
- 希望尽量减少 AI 自行发挥

### 2.2 何时使用短版 Prompt

推荐在以下情况使用短版 Prompt：

- 你已经确认 AI 知道当前项目结构
- 需求规则已明确，不需要过多背景说明
- 希望快速复制粘贴使用

### 2.3 使用方式

直接将 Prompt 复制给 AI 即可。

如果业务规则变化，只需要替换以下内容：

- 国籍选项
- 证件类型选项
- 校验规则
- 默认值
- 成功提示文案
- 错误提示文案

## 3. 可替换变量

为便于复用，以下变量建议在使用前按实际需求替换：

```text
{nationality_options}
{document_options}
{validation_rules}
{default_selection}
{success_message_format}
{error_message_format}
```

示例：

```text
{nationality_options}
- 中华人民共和国
- 中国香港
- 中国澳门
- 中国台湾
- 其他外籍（如美国等）

{document_options}
- 居民身份证
- 护照
- 军人证
- 港澳台证件
- 外国人永久居留身份证

{default_selection}
- 默认国籍：中华人民共和国
- 默认证件类型：居民身份证
```

## 4. 主 Prompt

```md
你是一名资深前端工程师，请在当前 Vue 3 + TypeScript 项目中直接实现一个“国籍与证件类型”表单功能。不要只给方案，不要输出伪代码，请直接生成可运行的完整代码、必要测试，以及最终验证说明。

请严格遵守以下要求：

一、功能目标

实现一个包含“国籍”和“证件类型”的表单。

基础数据如下：

{nationality_options}

{document_options}

默认值如下：

{default_selection}

二、业务规则

请按以下规则做国籍与证件类型的交叉校验：

{validation_rules}

三、交互要求

1. 国籍下拉框展示全部国籍选项。
2. 证件类型下拉框展示全部证件类型选项。
3. 证件类型不要随着国籍切换而过滤或联动隐藏，必须始终全量展示。
4. 切换国籍时，允许切换，但不要自动修改当前证件类型。
5. 用户切换证件类型时，需要基于当前国籍做即时校验。
6. 如果证件类型不符合当前国籍规则：
   - 立即弹窗提示
   - 证件类型保持原值不变
   - 下拉框视觉值回退到原来的有效值
7. 用户点击提交时，需要再次执行同一套校验。
8. 如果提交时不合法：
   - 弹窗提示错误
   - 阻止提交
9. 如果提交时合法：
   - 弹窗显示成功信息

成功提示文案格式：

{success_message_format}

错误提示文案格式：

{error_message_format}

四、技术实现约束

请严格按当前项目结构实现，不要把所有逻辑都堆在 App.vue 里。

采用以下分层：

1. `src/features/identity-form/types.ts`
   - 放核心类型定义
   - 包括 NationalityId、DocumentTypeId、PolicyId、ValidationContext、ValidationResult、SelectionPolicy 等

2. `src/features/identity-form/catalog.ts`
   - 放国籍目录和证件目录
   - 国籍配置中使用 policyId 绑定规则

3. `src/features/identity-form/policies.ts`
   - 放策略模式实现
   - 用策略注册表管理不同规则
   - 至少支持 allow-list 规则

4. `src/features/identity-form/service.ts`
   - 提供统一查询与校验能力
   - 负责：
     - 获取所有国籍
     - 获取所有证件
     - 获取当前国籍允许的证件
     - 校验当前选择是否合法
     - 统一生成错误提示文案
     - 返回默认选择

5. `src/App.vue`
   - 只负责页面状态、视图渲染和事件处理
   - 不要直接在组件中硬编码国籍与证件规则

五、实现细节要求

1. 使用 Vue 3 Composition API 和 TypeScript。
2. 保持类型安全，避免宽松的 any。
3. 组件中应显示：
   - 国籍字段
   - 证件类型字段
   - 当前国籍说明
   - 当前国籍允许的证件提示
   - 当前已选国籍和已选证件摘要
   - 提交按钮
4. service 层要负责规则查找和文案生成。
5. 多个国籍如果规则相同，应复用同一条 policy，不要复制规则代码。
6. 要有默认值兜底逻辑，防止查不到国籍、证件或 policy 时直接报错。

六、测试要求

请补充以下测试：

1. 组件测试 `src/__tests__/App.spec.ts`
   至少覆盖：
   - 页面能展示全部证件类型
   - 非法证件选择时弹窗
   - 非法证件选择后值回退，不改变当前有效值
   - 切换国籍后辅助文案更新
   - 非法组合提交时拦截
   - 合法组合提交成功

2. 服务测试 `src/features/identity-form/__tests__/service.spec.ts`
   至少覆盖：
   - 获取全量证件目录
   - 获取不同国籍允许的证件列表
   - 多个国籍复用同一策略
   - 非法组合返回正确的错误文案
   - 合法组合返回 valid: true

七、代码风格要求

1. 保持结构清晰，职责边界明确。
2. 优先使用配置驱动 + 策略模式 + service 层，而不是在组件中堆 if/else。
3. 如果需要文案拼接，统一放在 service 中，不要分散在多个组件事件里。
4. 新增国籍和证件时，应尽量只改 catalog 或 policies。

八、交付要求

请输出：

1. 完整可运行代码
2. 所有新增或修改的文件内容
3. 最终验证步骤
4. 运行结果摘要

最后请明确说明是否已经通过以下命令验证：

- `pnpm test:unit --run`
- `pnpm build`
```

## 5. 短版 Prompt

```md
请在当前 Vue 3 + TypeScript 项目中直接实现一个“国籍与证件类型”表单，不要只给方案，请直接输出完整代码、测试和验证结果。

要求如下：

- 国籍下拉展示全部国籍
- 证件类型下拉展示全部证件，并且始终全量展示，不做联动过滤
- 切换国籍时不自动修改当前证件
- 切换证件类型时按当前国籍做即时交叉校验
- 如果选择不合法：`alert` 提示，并且证件类型保持原值不变
- 提交时再次校验，不合法则拦截提交并 `alert`
- 合法提交时 `alert` 显示已选国籍和证件类型

请严格按以下分层实现：

- `src/features/identity-form/types.ts`
- `src/features/identity-form/catalog.ts`
- `src/features/identity-form/policies.ts`
- `src/features/identity-form/service.ts`
- `src/App.vue`

要求：

- 使用配置驱动 + 策略模式 + service 层
- 不要把规则硬编码在 App.vue
- 多个国籍相同规则要复用同一 policy
- 要有默认值和兜底逻辑
- 补 `src/__tests__/App.spec.ts`
- 补 `src/features/identity-form/__tests__/service.spec.ts`
- 最后通过：
  - `pnpm test:unit --run`
  - `pnpm build`

业务数据：

{nationality_options}

{document_options}

默认值：

{default_selection}

校验规则：

{validation_rules}

成功提示文案：

{success_message_format}

错误提示文案：

{error_message_format}
```

## 6. 当前功能可直接替换的示例变量

下面是一组基于当前项目可直接使用的示例变量。

### 6.1 国籍选项

```text
{nationality_options}
- 中华人民共和国
- 中国香港
- 中国澳门
- 中国台湾
- 其他外籍（如美国等）
```

### 6.2 证件类型选项

```text
{document_options}
- 居民身份证
- 护照
- 军人证
- 港澳台证件
- 外国人永久居留身份证
```

### 6.3 默认值

```text
{default_selection}
- 默认国籍：中华人民共和国
- 默认证件类型：居民身份证
```

### 6.4 校验规则

```text
{validation_rules}
- 中华人民共和国只能选择：居民身份证、军人证
- 中国香港只能选择：港澳台证件、护照
- 中国澳门只能选择：港澳台证件、护照
- 中国台湾只能选择：港澳台证件、护照
- 其他外籍（如美国等）只能选择：护照、外国人永久居留身份证
```

### 6.5 成功提示文案

```text
{success_message_format}
已选择国籍：{国籍名称}
已选择证件类型：{证件名称}
```

### 6.6 错误提示文案

```text
{error_message_format}
{国籍名称}不能选择“{证件名称}”，请改选：{允许证件类型列表}。
```

## 7. 推荐使用方式

### 7.1 首次生成

推荐使用：

- 主 Prompt

原因：

- 约束更完整
- 更容易一次性生成接近目标结构的代码
- 不容易遗漏测试、文案、分层和验证步骤

### 7.2 后续小改动

推荐使用：

- 短版 Prompt

适合场景：

- 新增一个国籍
- 新增一个证件类型
- 小幅调整规则
- 补测试

## 8. 使用注意事项

- 如果目标 AI 容易忽略测试要求，优先使用主 Prompt。
- 如果目标 AI 容易把逻辑全部写进组件，必须保留“不要把规则硬编码在 App.vue”这条约束。
- 如果业务规则发生变化，优先替换 `{validation_rules}`，而不是修改 Prompt 主体结构。
- 如果你希望 AI 同时生成需求文档或实现说明，建议在 Prompt 末尾额外追加文档输出要求，不要混在主功能要求里。

## 9. 总结

这套 Prompt 的目标不是泛化生成任意表单，而是稳定复刻当前项目这套“国籍 + 证件类型”功能实现方式：

- Vue 3 + TypeScript
- 目录配置驱动
- 策略模式
- service 层集中校验
- 组件层只处理交互
- 测试与构建一起交付

后续如果业务规则扩展，这套 Prompt 仍可复用，只需要替换变量区内容即可。
