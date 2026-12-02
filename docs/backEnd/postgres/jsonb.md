# PostgreSQL jsonb 使用语法

本文沿用一张 `users` 表,把「SQL 怎么写」和「执行后数据变成什么样」放在一起讲解。

以下示例按顺序执行,后一步会接着使用前一步修改后的数据。下文统一用格式化后的 JSON 展示数据,方便观察。

## 建表并插入数据

```sql
CREATE TABLE users (
    id   integer PRIMARY KEY,
    info jsonb
);

INSERT INTO users (id, info)
VALUES (
    1,
    '{
        "name": "Alice",
        "age": 28,
        "active": true,
        "address": {
            "city": "Los Angeles"
        },
        "tags": ["developer", "postgres"]
    }'::jsonb
);
```

插入后,`id = 1` 这条记录的 `info` 内容如下:

```json
{
  "name": "Alice",
  "age": 28,
  "active": true,
  "address": {
    "city": "Los Angeles"
  },
  "tags": ["developer", "postgres"]
}
```

## 读取字段

读取操作不修改数据,只返回查询结果。

### 读取名字和年龄

```sql
SELECT
    info ->> 'name' AS name,
    (info ->> 'age')::integer AS age
FROM users
WHERE id = 1;
```

查询结果:

| name  | age |
| ----- | --- |
| Alice | 28  |

这里 `->>` 取出文本,`::integer` 再把年龄转为整数。

### 读取嵌套对象和数组元素

```sql
SELECT
    info -> 'address' ->> 'city' AS city,
    info -> 'tags' ->> 0 AS first_tag
FROM users
WHERE id = 1;
```

查询结果:

| city        | first_tag |
| ----------- | --------- |
| Los Angeles | developer |

这两次 `SELECT` 都不会修改原来的 `info`。

## 修改普通字段

使用 `jsonb_set` 把年龄从 28 改成 29:

```sql
UPDATE users
SET info = jsonb_set(
    info,
    '{age}',
    '29'::jsonb
)
WHERE id = 1
RETURNING info;
```

`RETURNING info` 用来直接查看修改后的数据:

```json
{
  "name": "Alice",
  "age": 29,
  "active": true,
  "address": {
    "city": "Los Angeles"
  },
  "tags": ["developer", "postgres"]
}
```

这次只有 `age` 从 28 变成了 29。

## 修改嵌套字段

使用 `jsonb_set` 更换城市:

```sql
UPDATE users
SET info = jsonb_set(
    info,
    '{address,city}',
    '"San Francisco"'::jsonb
)
WHERE id = 1
RETURNING info;
```

修改后的数据:

```json
{
  "name": "Alice",
  "age": 29,
  "active": true,
  "address": {
    "city": "San Francisco"
  },
  "tags": ["developer", "postgres"]
}
```

`'{address,city}'` 表示依次进入 `address`、`city`。

注意字符串值的写法:

```sql
'"San Francisco"'::jsonb
```

外层单引号属于 SQL,内层双引号属于 JSON 字符串。

## 增加字段并覆盖已有字段

使用 `||` 合并操作符,新增 `email`,并把 `active` 改成 `false`:

```sql
UPDATE users
SET info = info || '{
    "email": "alice@example.com",
    "active": false
}'::jsonb
WHERE id = 1
RETURNING info;
```

修改后的数据:

```json
{
  "name": "Alice",
  "age": 29,
  "active": false,
  "address": {
    "city": "San Francisco"
  },
  "tags": ["developer", "postgres"],
  "email": "alice@example.com"
}
```

可以理解为:把右边对象的顶层字段合并进左边对象;字段不存在就增加,存在就覆盖。

## 删除字段

使用 `-` 操作符删除刚才增加的 `email`:

```sql
UPDATE users
SET info = info - 'email'
WHERE id = 1
RETURNING info;
```

修改后的数据:

```json
{
  "name": "Alice",
  "age": 29,
  "active": false,
  "address": {
    "city": "San Francisco"
  },
  "tags": ["developer", "postgres"]
}
```

## 根据 JSON 内容筛选记录

查找 `active` 为 `false` 的用户:

```sql
SELECT
    id,
    info ->> 'name' AS name,
    info ->> 'active' AS active
FROM users
WHERE info @> '{"active": false}'::jsonb;
```

按前面修改后的数据,查询结果是:

| id | name  | active |
| -- | ----- | ------ |
| 1  | Alice | false  |

这条语句只是筛选,不会修改数据。

## 最实用的写法

编写修改语句时,可以一直使用这个结构:

```sql
UPDATE 表名
SET jsonb字段 = 修改表达式
WHERE 筛选条件
RETURNING jsonb字段;
```

这样每执行一次修改,就能立即看到修改后的完整 JSON,不需要再单独写一次 `SELECT`。
